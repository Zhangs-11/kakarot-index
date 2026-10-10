import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

export default defineConfig({
  // 分享标签、站点地图和 RSS 里的完整网址都以这里为准，换域名时只改这一行
  site: 'https://kakarot-index.kakarot-space.workers.dev',
  // 案例页是 public/preschool.html，不经过 Astro 生成，需要手动加进站点地图
  integrations: [mdx(), sitemap({ customPages: ['https://kakarot-index.kakarot-space.workers.dev/preschool'] })],
});
