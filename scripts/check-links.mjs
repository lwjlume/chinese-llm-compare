#!/usr/bin/env node
/**
 * check-links.mjs — 全站内链死链检查（构建后跑）
 *
 * 扫 dist 下所有 html 文件里的站内链接（href="/..."），验证目标文件存在。
 * 外链（http 开头）不检查——由人工/浏览器巡检。
 *
 * 用途：
 *   1. 本地：npm run build && node scripts/check-links.mjs
 *   2. CI：build workflow 里跑，死链 = 构建失败（不让坏链接上线）
 *
 * 运行：node scripts/check-links.mjs
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

/** 递归收集 dist 下所有 html 文件 */
async function walkHtml(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkHtml(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** 站内路径 → dist 文件路径（/models/ → dist/models/index.html） */
function resolveTarget(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return null; // 相对路径/锚点跳过
  const rel = clean.endsWith('/') ? `${clean}index.html` : `${clean}/index.html`;
  return path.join(DIST, rel);
}

async function main() {
  const pages = await walkHtml(DIST);
  const broken = [];

  for (const page of pages) {
    const html = await readFile(page, 'utf-8');
    for (const href of html.matchAll(/href="([^"]+)"/g)) {
      const target = resolveTarget(href[1]);
      if (!target) continue;
      try {
        const s = await stat(target);
        if (!s.isFile()) throw new Error('not a file');
      } catch {
        const rel = path.relative(DIST, page).replaceAll('\\', '/');
        broken.push({ from: rel, href: href[1] });
      }
    }
  }

  if (broken.length) {
    console.error(`✗ ${broken.length} 个死链：`);
    for (const b of broken) console.error(`  ${b.from} → ${b.href}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ ${pages.length} 个页面，站内链接全部有效`);
  }
}

main();
