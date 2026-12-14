#!/usr/bin/env node
/**
 * fetch-pricing.mjs — 定价抓取管道（M1 第一版：手动跑通优先，Actions 调度后置）
 *
 * 数据流：官方定价页 → 解析 → 更新 data/models/*.json 的 pricing 字段
 * 设计原则：
 *   1. 单模型抓取失败不阻塞其他模型（逐个 try/catch）
 *   2. 价格突变 >50% 时打 flag 而不是直接覆盖（人工复核闸门）
 *   3. 所有写入带 lastChecked 时间戳，页面展示"数据新鲜度"
 *   4. 解析失败 = 告警信号，绝不静默写错数据
 *
 * pricing v2 结构（支持分时定价，对象形态）：
 *   "input":        { "offPeak": 0.66, "peak": 1.32 }   // cache miss，null = 未知
 *   "inputCached":  { "offPeak": 0.15, "peak": 0.3 }    // cache hit
 *   "output":       { "offPeak": 1.98, "peak": 3.96 }
 *   无分时定价的模型退化为 number。
 *
 * 代理：本机调试时用环境变量（Node 24 原生支持）：
 *   NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:10808 node scripts/fetch-pricing.mjs
 * GitHub Actions 无代理直连，无需任何配置。
 *
 * 运行：node scripts/fetch-pricing.mjs [--dry-run]
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)); // 中文路径安全锚定
const MODELS_DIR = path.join(ROOT, 'data', 'models');
const DRY_RUN = process.argv.includes('--dry-run');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

async function fetchHtml(url, { retries = 3, backoffMs = 2000 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
      // 502/503/504 多为代理或源站瞬断，可重试；4xx 语义性失败不重试
      if ([502, 503, 504].includes(res.status)) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { noRetry: true });
      return res.text();
    } catch (err) {
      lastErr = err;
      if (err.noRetry || attempt === retries) break;
      await new Promise(r => setTimeout(r, backoffMs * attempt));
    }
  }
  throw lastErr;
}

/* ---------- HTML 工具 ---------- */

const stripTags = (s) =>
  s.replace(/<[^>]+>/g, ' ').replace(/&[a-zA-Z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

/** 提取第一个 <table>，返回按行的 td 文本数组（丢空行） */
function firstTableRows(html) {
  const table = html.match(/<table[\s\S]*?<\/table>/)?.[0];
  if (!table) throw new Error('未找到 <table>');
  return [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)]
    .map(m => [...m[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => stripTags(c[1])))
    .filter(cells => cells.length > 0);
}

/* ---------- DeepSeek 解析器 ----------
 * 页面实测结构（2026-12-14，rowspan 拆行后模式固定）：
 *   ['MODEL', 'deepseek-flash(1)', 'deepseek-v4-pro']
 *   ['PRICING(2)', '1M INPUT TOKENS(CACHE HIT)', 'OFF-PEAK', '$0.003', '$0.022']
 *   ['PEAK', '$0.006', '$0.044']                    ← 组名被 rowspan 吞掉的续行
 *   ['1M INPUT TOKENS(CACHE MISS)', 'OFF-PEAK', '$0.15', '$0.66']
 *   ...
 * 状态机：组名行切换字段，OFF-PEAK/PEAK 行归属当前字段。
 */
function parseDeepSeek(html) {
  const rows = firstTableRows(html);

  const modelRow = rows.find(r => /^MODEL$/i.test(r[0]));
  if (!modelRow) throw new Error('未找到 MODEL 表头行');
  const names = modelRow.slice(1).map(s => s.replace(/\s*\(\d+\)\s*$/, '').trim());
  if (!names.length) throw new Error('未解析出模型列');

  const fieldMatchers = [
    { re: /INPUT\s+TOKENS?\s*\(CACHE\s*HIT\)/i, field: 'inputCached' },
    { re: /INPUT\s+TOKENS?\s*\(CACHE\s*MISS\)/i, field: 'input' },
    { re: /1M\s+OUTPUT\s+TOKENS/i, field: 'output' },
  ];

  const variants = Object.fromEntries(names.map(n => [n, {}]));
  let field = null;

  for (const cells of rows) {
    const joined = cells.join(' | ');
    const matcher = fieldMatchers.find(f => f.re.test(joined));
    if (matcher) field = matcher.field;

    const tierCell = cells.find(c => /^(OFF-PEAK|PEAK)$/i.test(c));
    const prices = (joined.match(/\$[\d.]+/g) ?? []).map(s => parseFloat(s.slice(1)));
    if (!tierCell || !field) continue;

    const take = prices.slice(-names.length);
    if (take.length !== names.length) {
      throw new Error(`${field}/${tierCell} 价格数量不符（期望 ${names.length}）: ${joined}`);
    }
    const tierKey = /^OFF-PEAK$/i.test(tierCell) ? 'offPeak' : 'peak';
    names.forEach((name, i) => {
      variants[name][field] = { ...variants[name][field], [tierKey]: take[i] };
    });
  }

  // 三字段 × 两档位全齐才算解析成功
  for (const [name, v] of Object.entries(variants)) {
    for (const f of ['input', 'inputCached', 'output']) {
      if (!v[f]) throw new Error(`${name}.${f} 缺失——页面结构可能变了，人工复核`);
    }
  }
  return { variants };
}

/* ---------- Qwen（阿里云 Model Studio 国际站）解析器 ----------
 * 页面实测结构（2026-12-14，每模型一页，如 /help/en/model-studio/qwen4-max）：
 *   ['Model ID(+cache链接)', 'Service Deployment Scope', 'Pattern',
 *    'Input tokens per request', 'Input unit price (per million tokens)',
 *    'Output unit price (per million tokens)', 'Free quota...']
 *   ['qwen4-max', 'International', 'Non-thinking and thinking modes', '0<Token≤1M', '$1.5', '$4.5', '1 million tokens']
 *   ['qwen4-max', 'Global',        '...',                             '0<Token≤1M', '$1.413', '$4.24', '']
 * 规则：取 International 部署行（国际用户默认价）；无则取首行。
 * 阶梯 token 档位（0<Token≤1M）若出现多档，取最低档（大多数请求落这档），阶梯存 variants。
 * cache 价：定价页只有规则链接，倍率在 context-cache 页（实测 2026-12-14）：
 *   显式缓存读 = 10% × input 价（写入 125%）；隐式缓存读 = 20% × input 价（写入 100%）
 *   → inputCached 取"典型值"（implicit 20%，大多数用户默认 implicit，无需额外调用）
 */
const QWEN_CACHE_READ_RATE = 0.2; // implicit cache read = 20% of input（显式 10%，见 notes）

function parseQwen(html) {
  const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => m[0]);
  const priceTable = tables.find(t => /Input unit price/i.test(t));
  if (!priceTable) throw new Error('未找到 Input unit price 表格');

  const rows = [...priceTable.matchAll(/<tr[\s\S]*?<\/tr>/g)]
    .map(m => [...m[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => stripTags(c[1])))
    .filter(cells => cells.length >= 6);

  const dataRows = rows.filter(cells => /^\$[\d.]+$/.test(cells[4]));
  if (!dataRows.length) throw new Error('定价表无价格行——页面结构可能变了');

  const pick = (cells) => {
    const input = parseFloat(cells[4].slice(1));
    return {
      input,
      inputCached: Math.round(input * QWEN_CACHE_READ_RATE * 1000) / 1000,
      output: parseFloat(cells[5].slice(1)),
    };
  };

  // 全部档位存 variants（key = 部署范围|token档位）
  const variants = {};
  for (const r of dataRows) {
    variants[`${r[1]}|${r[3]}`.replace(/[^\w|≤<+.-]/g, '')] = pick(r);
  }

  return { variants };
}

/* ---------- Kimi（Moonshot AI platform.kimi.ai）解析器 ----------
 * 页面实测结构（2026-12-14，React SSR 打包文本，无 <table>）：
 *   DocTable groups/columns 定义 + rows:[[...]]，单元格是反引号字符串：
 *   rows:[[_jsx(_components.a,{href:.../guide/kimi-k3-1-pro-quickstart`,children:`kimi-k3.1-pro`}),
 *         `$2.00 / MTok`,`$10.00 / MTok`,`$0.20 / MTok`,`$2.00 / MTok`,`$4.00 / MTok`],...]
 * 列序（K3 Series）：Model | Input | Output | Cached Input | 5m writes | 1h writes
 * 策略：定位目标模型名的行，从该行起顺序抓 $X.XX 序列 → [input, output, cached, w5m, w1h]。
 */
function parseKimi(html) {
  const modelName = 'kimi-k3.1-pro';
  // 每个模型行 = children:`<模型名>` 后跟 N 个 `$X.XX / MTok`
  const rowRe = new RegExp(
    `children:\`(${modelName}-highspeed|${modelName})\`([\\s\\S]{0,400}?)\\]`,
  );
  const m = html.match(rowRe);
  if (!m) throw new Error(`未找到 ${modelName} 价格行`);

  const prices = [...m[2].matchAll(/\$([\d.]+)\s*\/\s*MTok/g)].map(x => parseFloat(x[1]));
  // K3 表 6 列 = model + 5 价格；K2 表 4 列 = model + 3 价格
  if (prices.length < 3) throw new Error(`价格列数量异常: ${prices.length}`);

  const isK3 = prices.length >= 5; // K3: input,output,cached,w5m,w1h
  const [input, output, inputCached] = prices;
  const variants = {
    [modelName]: { input, inputCached, output },
  };
  if (isK3) {
    const highspeed = m[1].includes('highspeed');
    if (!highspeed) {
      // highspeed 行（2x 价）也存档——突发高速场景的对比数据点
      const hs = html.match(new RegExp(`children:\`${modelName}-highspeed\`([\\s\\S]{0,400}?)\\]`));
      const hp = hs ? [...hs[1].matchAll(/\$([\d.]+)\s*\/\s*MTok/g)].map(x => parseFloat(x[1])) : [];
      if (hp.length >= 3) variants[`${modelName}-highspeed`] = { input: hp[0], inputCached: hp[2], output: hp[1] };
    }
  }
  return { variants };
}

/* ---------- MiniMax（platform.minimax.io）解析器 ----------
 * 页面实测结构（2026-12-14，Mintlify 静态 HTML）：
 *   <th>Model | Input $/M | Output $/M | Prompt caching Read $/M</th>
 *   <tr><td><strong>MiniMax-M4</strong></td><td>$0.80</td><td>$3.10</td><td>$0.05</td></tr>
 * M3 在 Legacy Models 分区，同一模型有 4 行（Standard/Priority 两 tab × 两个 token 档）：
 *   Standard ≤512k: $0.60→$0.30（折后价） | Priority ≤512k: $0.90→$0.45（= 1.5x standard）
 *   页面注记原文："Pricing is 1.5x standard"（priority tier）
 * 规则：
 *   - 同 key（模型名+档位）多行时取第一个出现的（Standard tab 先渲染，Priority 后渲染）
 *   - 价格取单元格最后一个 $ 数字（= <del>划线价</del> 之后的折后实付价）
 */
function parseMiniMax(html) {
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => stripTags(c[1])))
    .filter(cells => cells.length >= 4);

  /** 单元格价格：可能 "$0.60 $0.30"（折扣），取最后一个；纯数字取之；否则 null */
  const num = (s) => {
    const all = [...s.matchAll(/\$([\d.]+)/g)].map(m => parseFloat(m[1]));
    return all.length ? all[all.length - 1] : null;
  };

  const variants = {};
  for (const cells of rows) {
    const name = cells[0].replace(/\s*≤.*$/, '').replace(/\s*>.*$/, '').trim();
    if (!/^MiniMax-M[\w.\-]+$/.test(name)) continue;
    const v = { input: num(cells[1]), inputCached: num(cells[3]), output: num(cells[2]) };
    // 带阶梯的行（M3 ≤512k / >512k）区分开
    const tier = /≤\s*512k/i.test(cells[0]) ? '|0token≤512k' : />\s*512k/i.test(cells[0]) ? '|>512k' : '';
    const key = `${name}${tier}`;
    if (v.input == null || v.output == null) continue;
    if (key in variants) continue; // Standard/Priority tab 双份：只认先出现的 Standard 价
    variants[key] = v;
  }
  if (!Object.keys(variants).length) throw new Error('未解析出任何 MiniMax 模型价格行');

  return { variants };
}

/* ---------- GLM（智谱 z.ai 国际站）解析器 ----------
 * 页面实测结构（2026-12-14，静态 HTML 表格 + SSR 冗余，同一数据出现两遍）：
 *   <th>Model | Input | Cached Input | Cached Input Storage | Output</th>
 *   <tr><td>GLM-5.4</td><td>$1.4</td><td>$0.26</td><td>Limited-time Free</td><td>$4.4</td></tr>
 * 规则：解析 HTML 表（不碰 SSR 段，数据相同），按目标模型名精确取行。
 */
function parseGLM(html) {
  const modelName = 'GLM-5.4';
  // 只取 <td> 开头的纯 HTML 表行（SSR 段是 _jsx 调用，天然排除）
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => stripTags(c[1])))
    .filter(cells => cells.length >= 5);

  const target = rows.find(r => r[0] === modelName);
  if (!target) throw new Error(`未找到 ${modelName} 行`);

  const num = (s) => /^\$[\d.]+$/.test(s) ? parseFloat(s.slice(1)) : null;
  const input = num(target[1]);
  const output = num(target[4]);
  if (input == null || output == null) throw new Error(`${modelName} 价格非数字: ${target.join(' | ')}`);

  return {
    variants: {
      [modelName]: { input, inputCached: num(target[2]), output },
    },
  };
}

/* ---------- 抓取器注册表 ----------
 * flagship：页面多模型列时，json 顶层 pricing 取哪个 variant（其余存 pricing.variants）
 */
const FETCHERS = {
  'deepseek-v4': {
    url: 'https://api-docs.deepseek.com/quick_start/pricing',
    flagship: 'deepseek-v4-pro',
    parse: parseDeepSeek,
  },
  'qwen4-max': {
    url: 'https://www.alibabacloud.com/help/en/model-studio/qwen4-max',
    flagship: 'International|0Token≤1M', // 国际站用户看到的默认部署价
    parse: parseQwen,
  },
  'kimi-k3.1-pro': {
    url: 'https://platform.kimi.ai/docs/pricing/chat',
    flagship: 'kimi-k3.1-pro',
    parse: parseKimi,
  },
  'glm-5.4': {
    url: 'https://docs.z.ai/guides/overview/pricing',
    flagship: 'GLM-5.4',
    parse: parseGLM,
  },
  'minimax-m4': {
    url: 'https://platform.minimax.io/docs/pricing/overview',
    flagship: 'MiniMax-M4',
    parse: parseMiniMax,
  },
};

/* ---------- 写入与突变检测 ---------- */

/** 价格归一化：number 或 {offPeak,peak} → 比较用数值（取 peak，保守） */
const priceNum = (v) => (v == null ? null : typeof v === 'number' ? v : (v.peak ?? v.offPeak ?? null));

/** 新旧价格差 >50% → flag，人工复核后才落盘 */
function detectSpike(oldV, newV) {
  const o = priceNum(oldV);
  const n = priceNum(newV);
  if (o == null || n == null || o === 0) return null;
  const change = Math.abs(n - o) / o;
  return change > 0.5 ? `${o} → ${n} (${Math.round(change * 100)}%)` : null;
}

async function main() {
  const files = (await readdir(MODELS_DIR)).filter(f => f.endsWith('.json'));
  console.log(`发现 ${files.length} 个模型文件${process.env.HTTPS_PROXY ? `（代理 ${process.env.HTTPS_PROXY}）` : '（直连）'}`);
  const report = { ok: [], failed: [], flagged: [] };

  for (const file of files) {
    const filePath = path.join(MODELS_DIR, file);
    const model = JSON.parse(await readFile(filePath, 'utf-8'));
    const fetcher = FETCHERS[model.id];
    if (!fetcher) { report.failed.push(`${model.id}: 无抓取器(未实现)`); continue; }

    try {
      const html = await fetchHtml(fetcher.url);
      const { variants } = fetcher.parse(html);
      const flagship = fetcher.flagship && variants[fetcher.flagship] ? variants[fetcher.flagship] : null;
      if (fetcher.flagship && !flagship) throw new Error(`flagship 列 ${fetcher.flagship} 不在页面中`);

      // 突变检测（旗舰价逐字段比）
      const spikes = flagship
        ? ['input', 'inputCached', 'output']
            .map(f => detectSpike(model.pricing?.[f], flagship[f]))
            .filter(Boolean)
        : [];

      if (spikes.length) {
        report.flagged.push(`${model.id}: ${spikes.join('; ')}`);
        console.warn(`  ⚠ ${model.id} 价格突变，未写入（人工复核）: ${spikes.join('; ')}`);
        continue;
      }

      if (!DRY_RUN) {
        if (flagship) {
          model.pricing.input = flagship.input ?? null;
          model.pricing.inputCached = flagship.inputCached ?? null;
          model.pricing.output = flagship.output ?? null;
        }
        // 多 variant 页面：全量存档（后续对比页用）
        if (Object.keys(variants).length > 1) model.pricing.variants = variants;
        else delete model.pricing.variants;
        model.pricing.lastChecked = new Date().toISOString();
        await writeFile(filePath, JSON.stringify(model, null, 2) + '\n');
      }
      report.ok.push(model.id);
      console.log(`  ✓ ${model.id}: ${JSON.stringify(flagship ?? variants)}`);
    } catch (err) {
      report.failed.push(`${model.id}: ${err.message}`);
      console.error(`  ✗ ${model.id}: ${err.message}`);
    }
  }

  console.log('\n=== 抓取报告 ===');
  console.log(JSON.stringify(report, null, 2));
  if (report.failed.length) process.exitCode = 1; // Actions 感知失败
}

main();
