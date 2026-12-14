// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// 静态输出 + 站点域名（绑定 Cloudflare Pages 后填真实域名，pages.dev 阶段用默认）
export default defineConfig({
  output: 'static',

  // pages.dev 阶段域名；买正式域名后同步改这里 + robots.txt（TODO M3）
  site: 'https://chinese-llm-compare.pages.dev',

  integrations: [sitemap()]
});