// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// 静态输出 + 站点域名（绑定 Cloudflare Pages 后填真实域名，pages.dev 阶段用默认）
export default defineConfig({
  output: 'static',

  // TODO M3: 换成正式域名
  site: 'https://example.com',

  integrations: [sitemap()]
});