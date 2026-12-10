import rss from '@astrojs/rss';
import { getPublishedPosts } from '../lib/content';
import { columnName } from '../data/columns.js';

export async function GET(context) {
  const posts = await getPublishedPosts();
  return rss({
    title: 'Kakarot Index',
    description: 'Kakarot 关于 AI Agent 开发、工具与实践的笔记。',
    site: context.site,
    items: posts.map(post => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: [columnName(post.data.column)],
    })),
    customData: '<language>zh-cn</language>',
  });
}
