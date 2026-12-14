import { getCollection } from 'astro:content';

// 草稿只在本地预览时出现，正式构建时过滤掉；结果按发布时间从新到旧，同一天发布的按序号倒序防乱序
export async function getPublishedPosts() {
  const entries = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries.sort((a, b) =>
    b.data.pubDate.valueOf() - a.data.pubDate.valueOf() ||
    (b.data.order ?? 0) - (a.data.order ?? 0) ||
    a.id.localeCompare(b.id)
  );
}

// 字数 = 中文字符数 + 英文单词数；阅读时间按每分钟 400 字估，最少 1 分钟
export function readingStats(body = '') {
  const text = body
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const cjk = (text.match(/[一-鿿]/g) || []).length;
  const words = (text.match(/[A-Za-z0-9]+/g) || []).length;
  const chars = cjk + words;
  return { chars, minutes: Math.max(1, Math.round(chars / 400)) };
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' }).replaceAll('/', '.');
}
