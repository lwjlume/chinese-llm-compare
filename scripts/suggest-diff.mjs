#!/usr/bin/env node
/**
 * suggest-diff.mjs — 谷歌下拉词监控（周跑）
 *
 * 用途：对种子词批量拉谷歌 suggest，与上次快照 diff，新词 = 新选题线索。
 * 输出：data/suggest/snapshot.json（全量）+ 控制台打印新增词
 * 代理：本机跑加环境变量（同 fetch-pricing），Actions 海外直连
 *
 * 运行：node scripts/suggest-diff.mjs [--seed-file path]
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SNAPSHOT = path.join(ROOT, 'data', 'suggest', 'snapshot.json');

/** 种子词：P0/P1 核心对比词 + 品牌词组合（新版本号发布时人工补种子） */
const DEFAULT_SEEDS = [
  // P0 三方/四方
  'qwen vs kimi vs deepseek',
  'qwen vs kimi vs deepseek for coding',
  'qwen vs kimi vs deepseek vs glm',
  'kimi vs glm vs minimax',
  // 旗舰对旗舰
  'deepseek vs qwen',
  'deepseek vs kimi',
  'kimi vs deepseek for coding',
  'qwen vs deepseek for coding',
  'glm vs deepseek',
  'glm vs kimi',
  'glm vs qwen',
  'minimax vs glm',
  'minimax vs kimi',
  'minimax vs deepseek',
  // 版本级（版本号更新时人工维护）
  'qwen4 max vs',
  'kimi k3.1 pro vs',
  'deepseek v4 vs',
  'glm 5.4 vs',
  'minimax m4 vs',
  // 选型决策词
  'best chinese llm',
  'best chinese llm for coding',
  'cheapest llm api',
  'chinese llm leaderboard',
  'deepseek vs claude',
  'deepseek vs claude for coding',
  'qwen vs claude',
  // 品牌词
  'deepseek api',
  'qwen api pricing',
  'kimi api pricing',
  'glm api',
  'minimax api pricing',
  'deepseek off peak',
  'openrouter chinese models',
];

const seeds = process.argv.includes('--seed-file')
  ? (await readFile(process.argv[process.argv.indexOf('--seed-file') + 1], 'utf-8'))
      .split('\n').map(s => s.trim()).filter(Boolean)
  : DEFAULT_SEEDS;

async function suggest(q) {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for "${q}"`);
  const data = await res.json();
  return data[1] ?? [];
}

async function main() {
  const collected = {}; // seed → suggestions[]
  let failed = 0;
  for (const seed of seeds) {
    try {
      collected[seed] = await suggest(seed);
      console.log(`  ${seed} → ${collected[seed].length} 词`);
    } catch (err) {
      failed++;
      console.error(`  ✗ ${seed}: ${err.message}`);
    }
    // 礼貌间隔（suggest 接口宽松，但别当机器人）
    await new Promise(r => setTimeout(r, 1200));
  }
  if (failed > seeds.length / 3) {
    console.error(`超过 1/3 种子失败（${failed}/${seeds.length}），不写快照（网络问题？）`);
    process.exitCode = 1;
    return;
  }

  // 与上次快照 diff
  let prev = {};
  try { prev = JSON.parse(await readFile(SNAPSHOT, 'utf-8')); } catch { /* 首跑无快照 */ }
  const prevWords = new Set(Object.values(prev).flat());

  const newWords = new Map(); // word → 发现它的种子
  for (const [seed, words] of Object.entries(collected)) {
    for (const w of words) {
      if (!prevWords.has(w) && !(w in newWords)) newWords.set(w, seed);
    }
  }

  await mkdir(path.dirname(SNAPSHOT), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify(collected, null, 2) + '\n');

  // 新词清单落盘（CI 邮件通知的数据源；本地跑也会写，方便人工查看）
  await writeFile(
    path.join(ROOT, 'data', 'suggest', 'new-words.txt'),
    [...newWords.entries()].map(([w, seed]) => `[${seed}] ${w}`).join('\n') + (newWords.size ? '\n' : ''),
    'utf-8',
  );

  console.log(`\n=== 报告 ===`);
  console.log(`种子 ${seeds.length}，失败 ${failed}`);
  console.log(`总建议词 ${Object.values(collected).flat().length}，新增 ${newWords.size}`);
  if (newWords.size) {
    console.log('\n--- 新词（选题线索）---');
    for (const [w, seed] of newWords) console.log(`  [${seed}] ${w}`);
  }
}

main();
