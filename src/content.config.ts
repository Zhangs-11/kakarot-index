import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { columns } from './data/columns.js';

// 文章：src/content/blog 下每个 .md 或 .mdx 文件是一篇；要用交互组件的文章写成 .mdx
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // column 是栏目 id（见 src/data/columns.js），order 是在栏目里的序号；下一篇还没发布时，next 写它的标题，文末显示「撰写中」
    column: z.enum(columns.map(column => column.id) as [string, ...string[]]),
    order: z.number().optional(),
    next: z.string().optional(),
    // takeaways 是「读完你会知道」的几条要点，terms 是本篇术语和一句话解释，两者显示在文章侧栏
    takeaways: z.array(z.string()).default([]),
    terms: z.array(z.object({ term: z.string(), desc: z.string() })).default([]),
  }),
});

// 作品：src/content/works.yaml 里每一项是一个作品
const works = defineCollection({
  loader: file('./src/content/works.yaml'),
  schema: z.object({
    category: z.enum(['tools', 'skills', 'lab', 'services']),
    name: z.string(),
    kind: z.string(),
    description: z.string(),
    url: z.string(),
    tags: z.array(z.string()).default([]),
    order: z.number(),
  }),
});

export const collections = { blog, works };
