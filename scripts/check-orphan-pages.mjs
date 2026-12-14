#!/usr/bin/env node
/**
 * check-orphan-pages.mjs — 孤儿页检查（内链审计）
 *
 * 每页统计站内入链数；入链 = 0 的页面打告警（SEO 弱信号：爬虫难发现）。
 * 导航栏覆盖的页面天然 ≥1 入链；真孤儿页通常是"发了正文没挂索引"。
 *
 * 运行：node scripts/check-orphan-pages.mjs（build 之后跑，读 dist/）
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

async function walkHtml(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkHtml(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** 文件路径 → 站点 URL（/models/x/index.html → /models/x/） */
const toUrl = (file) => {
  const rel = path.relative(DIST, file).replaceAll('\\', '/');
  return '/' + rel.replace(/index\.html$/, '');
};

async function main() {
  const pages = await walkHtml(DIST);
  const incount = new Map();

  for (const page of pages) {
    const html = await readFile(page, 'utf-8');
    for (const href of html.matchAll(/href="(\/[^"#]*)"/g)) {
      const url = href[1].endsWith('/') ? href[1] : href[1] + '/';
      incount.set(url, (incount.get(url) ?? 0) + 1);
    }
  }

  const orphans = pages
    .map(toUrl)
    .filter(url => url !== '/' && (incount.get(url) ?? 0) === 0);

  if (orphans.length) {
    console.warn(`⚠ ${orphans.length} 个孤儿页（站内无入链）:`);
    for (const u of orphans) console.warn(`  ${u}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${pages.length} 个页面，无孤儿页`);
  }
}

main();
