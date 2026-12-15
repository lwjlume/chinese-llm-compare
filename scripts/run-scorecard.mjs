#!/usr/bin/env node
/**
 * run-scorecard.mjs — 实测跑分器（M1.5 护城河的执行端）
 *
 * 流程：data/benchmarks/tasks/*.json → 逐模型逐任务跑 → 验收脚本判 pass
 *       → data/benchmarks/{runId}-{model}.json
 *
 * LLM 上行：OpenAI 兼容接口，可配置（方案第五节工程约束——轮询池是免费上行，
 * 失效可切官方 API，不单点依赖）。
 * 配置来源（优先级）：环境变量 > config.json（gitignore）
 *   SCORECARD_BASE_URL  e.g. 轮询池地址 或 https://api.deepseek.com/v1
 *   SCORECARD_API_KEY
 *   SCORECARD_MODELS    逗号分隔 model id（对应池内模型名）
 *
 * 运行：node scripts/run-scorecard.mjs [--models a,b] [--tasks tier]
 */
import { readdir, readFile, writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileP = promisify(execFile);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TASKS_DIR = path.join(ROOT, 'data', 'benchmarks', 'tasks');

const BASE_URL = process.env.SCORECARD_BASE_URL;
const API_KEY = process.env.SCORECARD_API_KEY;
const MODELS = (process.env.SCORECARD_MODELS || '').split(',').map(s => s.trim()).filter(Boolean);
const ROUNDS = 3; // 每模型每任务 3 次取中位

if (!BASE_URL || !API_KEY || !MODELS.length) {
  console.error('缺配置：SCORECARD_BASE_URL / SCORECARD_API_KEY / SCORECARD_MODELS（逗号分隔）');
  console.error('示例：SCORECARD_BASE_URL=https://pool.example/v1 SCORECARD_API_KEY=xx SCORECARD_MODELS=minimax-m3.1-flash,glm-5.3-flash node scripts/run-scorecard.mjs');
  process.exitCode = 1;
}

/** OpenAI 兼容 chat 调用（上行地址来自环境变量配置，非用户输入） */
async function chat(model, messages, { retries = 5, backoffMs = 10000 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify({ model, messages, temperature: 0.2 }),
      });
      // 503/504/429 = 池子瞬时限流，退避重试；4xx 语义错误不重试
      if ([502, 503, 504, 429].includes(res.status)) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`), { noRetry: true });
      const data = await res.json();
      const msg = data.choices?.[0]?.message ?? {};
      // 思考型模型（glm/minimax）带 reasoning_content——content 才是正式答案
      const content = msg.content || '';
      if (!content && msg.reasoning_content) {
        console.warn(`  ⚠ ${model} 只返回了思考段没有正文（可能被截断），按失败计`);
      }
      return {
        content,
        reasoning: msg.reasoning_content || null,
        usage: data.usage ?? { prompt_tokens: 0, completion_tokens: 0 },
      };
    } catch (err) {
      lastErr = err;
      if (err.noRetry || attempt === retries) break;
      await new Promise(r => setTimeout(r, backoffMs * attempt));
    }
  }
  throw lastErr;
}

/** 在临时目录跑验收：写文件 → pytest（支持多文件提交 + 动态 needle 任务） */
async function verify(task, output) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'scorecard-'));
  try {
    for (const [name, content] of Object.entries(task.setup?.files ?? {})) {
      await writeFile(path.join(dir, name), content, 'utf-8');
    }
    // 动态任务（kind: dynamic-needle）的验证文件来自 verifyFiles
    for (const [name, content] of Object.entries(task.verifyFiles ?? {})) {
      await writeFile(path.join(dir, name), content, 'utf-8');
    }

    // 解析模型提交：'--- filename ---' 多文件格式 或 单代码块
    const files = parseSubmission(output);
    if (!files.length) throw new Error('模型输出中未找到可写入的代码');

    // 单文件提交：落到 verify 推断的产出文件名（老逻辑，兼容 fix/feature/refactor 题）
    const singleName = task.verify.match(/python -m pytest (\S+)/)?.[1]?.replace('test_', '').replace('.py', '') + '.py';
    for (const { name, content } of files) {
      const target = name === '__single__' ? singleName : name;
      await writeFile(path.join(dir, target), content, 'utf-8');
    }

    const { stdout } = await execFileP('python', ['-m', 'pytest', path.basename(task.verify.split(' ').pop()), '-q'], {
      cwd: dir, timeout: 30000,
    });
    return { pass: !stdout.includes('failed'), log: stdout.slice(-400) };
  } catch (err) {
    // pytest 非零退出 = fail
    return { pass: false, log: (err.stdout || err.message).slice(-400) };
  }
}

/**
 * 解析模型提交：
 *   '--- filename ---\n<code>' 格式（多文件任务约定）→ 逐文件提取
 *   ```fenced``` 或裸代码 → 单文件（按 verify 推断的产出文件名）
 */
function parseSubmission(text) {
  // 多文件格式：按 '--- filename ---' 标记行分割（regex lookahead 会在空行提前停，故用 split）
  const parts = text.split(/^---\s*([\w./-]+)\s*---\s*$/m);
  if (parts.length >= 3) {
    const files = [];
    for (let i = 1; i < parts.length; i += 2) {
      const name = parts[i].trim();
      const content = (parts[i + 1] ?? '').trim() + '\n';
      if (name.endsWith('.py') && content.length > 1) files.push({ name, content });
    }
    if (files.length) return files;
  }
  // 单文件：fenced 代码块优先，否则整段文本
  const fence = text.match(/```[\w]*\n([\s\S]*?)```/);
  return [{ name: '__single__', content: ((fence ? fence[1] : text).trim() + '\n') }];
}

/* ---------- 动态 needle 任务支持 ---------- */

/** 按 seed 生成确定性 haystack + needles（跨 run 可复现） */
function generateNeedle(task) {
  const { haystackKB = 40, needles = 3, seed = 1 } = task.params ?? {};
  // LCG 伪随机（确定性，不依赖 crypto 且跨平台一致）
  let state = seed >>> 0;
  const rand = (max) => {
    state = (state * 1103515245 + 12345) >>> 0;
    return state % max;
  };

  const lines = [];
  const totalLines = Math.ceil((haystackKB * 1024) / 80); // 每行约 80 字符
  const needlePositions = new Set(
    Array.from({ length: needles }, (_, i) => Math.floor((totalLines * (i + 0.5)) / needles)),
  );

  const endpoints = ['/api/v1/users', '/api/v1/orders', '/api/v1/search'];
  const verbs = ['GET', 'POST', 'GET'];
  const rates = [100, 250, 40];

  let needleIdx = 0;
  for (let i = 0; i < totalLines; i++) {
    if (needlePositions.has(i)) {
      lines.push(`CONTRACT: endpoint=${endpoints[needleIdx]} method=${verbs[needleIdx]} rate=${rates[needleIdx]}`);
      needleIdx++;
    } else {
      const ts = `2026-12-14T${String(6 + rand(18)).padStart(2, '0')}:${String(rand(60)).padStart(2, '0')}:${String(rand(60)).padStart(2, '0')}`;
      const level = ['INFO', 'DEBUG', 'INFO', 'WARN'][rand(4)];
      const svc = ['auth', 'billing', 'search', 'gateway'][rand(4)];
      const msg = `request id=req-${rand(900000) + 100000} latency=${rand(800) + 12}ms status=${rand(2) ? 200 : 500}`;
      lines.push(`${ts} ${level} ${svc} ${msg}`);
    }
  }
  return { haystack: lines.join('\n'), expected: Object.fromEntries(endpoints.map((e, i) => [e, rates[i]])) };
}

/** 组装任务的用户 prompt（静态任务拼文件，动态任务渲染模板） */
function buildPrompt(task) {
  if (task.kind === 'dynamic-needle') {
    const { haystack } = generateNeedle(task);
    return task.prompt_template
      .replaceAll('{needles}', String(task.params?.needles ?? 3))
      .replaceAll('{haystack}', haystack);
  }
  return `${task.prompt}\n\nFiles:\n${Object.entries(task.setup.files)
    .map(([n, c]) => `--- ${n} ---\n${c}`)
    .join('\n')}`;
}

/**
 * agent-loop 任务：模型看不到测试文件，只拿到 pytest 失败摘要。
 * 循环：提交代码 → 跑测试 → 通过则结束；失败则把摘要喂回去，最多 maxTurns 轮。
 * 返回 { pass, seconds, tokens, log, output }（output 含轮次历史，供诊断）。
 */
async function runAgentLoop(model, task) {
  const t0 = Date.now();
  const maxTurns = task.params?.maxTurns ?? 4;
  const targetFile = task.params?.targetFile;
  if (!targetFile) throw new Error('agent-loop 任务缺 params.targetFile');

  const messages = [
    {
      role: 'user',
      content: (task.systemPrompt ?? '').replaceAll('{maxTurns}', String(maxTurns)) +
        '\n\nFirst failure summary will follow in the next message.',
    },
  ];

  let tokensTotal = { in: 0, out: 0 };
  let history = [];
  let lastLog = '';
  let pass = false;
  let turn = 0;

  // 临时目录：每轮重跑测试
  const dir = await mkdtemp(path.join(os.tmpdir(), 'scorecard-agent-'));
  try {
    for (const [name, content] of Object.entries(task.setup?.files ?? {})) {
      await writeFile(path.join(dir, name), content, 'utf-8');
    }

    for (turn = 1; turn <= maxTurns; turn++) {
      // 第 1 轮给初始失败摘要；后续轮给最新摘要
      const feedback = await runPytest(dir, task);
      if (feedback.pass) { pass = true; break; } // 当前代码已通过（第 1 轮直接过 = 无需修复？不会发生：初始代码必失败）

      messages.push({ role: 'user', content: `Failure summary (turn ${turn}/${maxTurns}):\n\n${feedback.log}` });
      const { content, usage } = await chat(model, messages);
      tokensTotal.in += usage.prompt_tokens;
      tokensTotal.out += usage.completion_tokens;
      messages.push({ role: 'assistant', content });
      history.push(`[turn ${turn}] ${content.slice(0, 500)}`);

      // 提交并验证
      const files = parseSubmission(content);
      let wrote = false;
      for (const { name, content: code } of files) {
        const target = name === '__single__' ? targetFile : name;
        if (target === targetFile || target.endsWith('.py')) {
          await writeFile(path.join(dir, target), code, 'utf-8');
          wrote = true;
        }
      }
      if (!wrote) { lastLog = 'no valid python file in submission'; continue; }
      lastLog = feedback.log.slice(-400);
    }
    // maxTurns 用尽后最后验一次（循环内 break 时已是 pass）
    if (!pass && turn > maxTurns) {
      const final = await runPytest(dir, task);
      pass = final.pass;
      lastLog = final.log.slice(-400);
    }
  } finally {
    // 临时目录留给 OS 清理（避免 async 清理竞态）
  }

  return {
    pass, seconds: Math.round((Date.now() - t0) / 1000),
    tokens: tokensTotal, log: pass ? 'agent-loop pass' : lastLog,
    output: `TURNS=${turn} PASS=${pass}\n${history.join('\n').slice(0, 3500)}`,
  };
}

/** 在目录里跑任务的 pytest，返回 { pass, log } */
async function runPytest(dir, task) {
  const testFile = path.basename(task.verify.split(' ').pop());
  try {
    const { stdout } = await execFileP('python', ['-m', 'pytest', testFile, '-q'], { cwd: dir, timeout: 30000 });
    return { pass: !stdout.includes('failed'), log: stdout.slice(-1200) };
  } catch (err) {
    return { pass: false, log: (err.stdout || err.message).slice(-1200) };
  }
}

async function main() {
  const taskFiles = (await readdir(TASKS_DIR)).filter(f => f.endsWith('.json'));
  const tasks = await Promise.all(taskFiles.map(f => readFile(path.join(TASKS_DIR, f), 'utf-8').then(JSON.parse)));
  const runId = new Date().toISOString().slice(0, 10);

  for (const model of MODELS) {
    const out = { runId, model, tasks: [], summary: {} };
    for (const task of tasks) {
      const attempts = [];
      for (let i = 0; i < ROUNDS; i++) {
        const t0 = Date.now();
        try {
          let result;
          if (task.kind === 'agent-loop') {
            result = await runAgentLoop(model, task);
          } else {
            const { content, usage } = await chat(model, [
              { role: 'user', content: buildPrompt(task) },
            ]);
            const v = await verify(task, content);
            result = {
              pass: v.pass, seconds: Math.round((Date.now() - t0) / 1000),
              tokens: usage, log: v.log, output: content.slice(0, 4000),
            };
          }
          attempts.push({
            pass: result.pass, seconds: result.seconds,
            tokens: result.tokens, log: result.log,
            // 存模型实际产出的代码（截断 4KB）——失败诊断和"应试行为"分析靠它
            output: result.output,
          });
        } catch (err) {
          attempts.push({ pass: false, error: err.message.slice(0, 200), seconds: Math.round((Date.now() - t0) / 1000) });
        }
      }
      const passes = attempts.filter(a => a.pass).length;
      out.tasks.push({ taskId: task.taskId, tier: task.tier, passRate: passes / ROUNDS, attempts });
      console.log(`  ${model} / ${task.taskId}: ${passes}/${ROUNDS} pass`);
    }
    out.summary = {
      passRate: out.tasks.reduce((s, t) => s + t.passRate, 0) / out.tasks.length,
      medianSeconds: median(out.tasks.flatMap(t => t.attempts.filter(a => a.pass).map(a => a.seconds))),
      costUsd: null, // 汇总时按各家单价算（单价来自 data/models，跑完接）
    };
    await mkdir(path.join(ROOT, 'data', 'benchmarks'), { recursive: true });
    const file = path.join(ROOT, 'data', 'benchmarks', `${runId}-${model.replace(/[^\w.-]/g, '_')}.json`);
    await writeFile(file, JSON.stringify(out, null, 2) + '\n');
    console.log(`✓ ${file}`);
  }
}

const median = arr => arr.length ? arr.sort((a, b) => a - b)[Math.floor(arr.length / 2)] : null;

main();
