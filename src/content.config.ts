import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// 文章：src/content/blog 下每个 .md 文件是一篇
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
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
