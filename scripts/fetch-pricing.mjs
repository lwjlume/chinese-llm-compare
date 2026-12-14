#!/usr/bin/env node
/**
 * fetch-pricing.mjs — 定价抓取管道（M1 第一版：手动跑通优先，Actions 调度后置）
 *
 * 数据流：官方定价页 → 解析 → 更新 data/models/*.json 的 pricing 字段
 * 设计原则：
 *   1. 单模型抓取失败不阻塞其他模型（逐个 try/catch，失败写 .errors）
 *   2. 价格突变 >50% 时打 flag 而不是直接覆盖（人工复核闸门）
 *   3. 所有写入带 lastChecked 时间戳，页面展示"数据新鲜度"
 *
 * 运行：node scripts/fetch-pricing.mjs [--dry-run]
 */
import { readFile, writeFile } from 'node:fs/promises';
import { glob } from 'node:fs/promises'; // node 22+
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MODELS_DIR = path.join(ROOT, 'data', 'models');
const DRY_RUN = process.argv.includes('--dry-run');

/** 每个模型的抓取器：官方页面 URL → 解析函数
 *  M1 版本先支持 DeepSeek（页面结构简单），其余模型逐个补。
 *  解析失败 = 管道告警信号，不静默吞掉。 */
const FETCHERS = {
  'deepseek-v4': {
    url: 'https://api-docs.deepseek.com/quick_start/pricing',
    parse(html) {
      // DeepSeek 定价页是静态表格，找 $X.XX/M tokens 模式
      // 具体选择器在 M1 调试时对照真实页面修——先留桩
      const prices = [...html.matchAll(/\$\s*([\d.]+)\s*\/\s*1M/g)].map(m => parseFloat(m[1]));
      return { raw: prices };
    },
  },
};

async function main() {
  const files = [];
  for await (const f of glob(path.join(MODELS_DIR, '*.json'))) files.push(f);

  console.log(`发现 ${files.length} 个模型文件`);
  const report = { ok: [], failed: [], flagged: [] };

  for (const file of files) {
    const model = JSON.parse(await readFile(file, 'utf-8'));
    const fetcher = FETCHERS[model.id];
    if (!fetcher) { report.failed.push(`${model.id}: 无抓取器(未实现)`); continue; }

    try {
      const res = await fetch(fetcher.url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const parsed = fetcher.parse(html);

      // 突变检测：新价 vs 旧价 >50% → flag 不覆盖
      const oldPrice = model.pricing?.input;
      // TODO M1 调试:从 parsed.raw 中识别 input/output（页面结构确认后实现）
      const flagged = oldPrice && parsed.raw.length && false; // 占位

      if (flagged) report.flagged.push(model.id);
      else if (!DRY_RUN) {
        model.pricing.lastChecked = new Date().toISOString();
        await writeFile(file, JSON.stringify(model, null, 2) + '\n');
      }
      report.ok.push(model.id);
      console.log(`  ✓ ${model.id}`);
    } catch (err) {
      report.failed.push(`${model.id}: ${err.message}`);
      console.error(`  ✗ ${model.id}: ${err.message}`);
    }
  }

  console.log('\n=== 抓取报告 ===');
  console.log(JSON.stringify(report, null, 2));
  // 非零退出码让 Actions 感知失败（failed 非空时告警）
  if (report.failed.length) process.exitCode = 1;
}

main();
