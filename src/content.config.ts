import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      plate: z.string(),
      summary: z.string(),
      meta: z.string(),
      lede: z.string(),
      description: z.string(),
      image: z.object({
        src: image(),
        alt: z.string(),
        caption: z.string(),
        kind: z.enum(['plate', 'screenshot']).default('screenshot'),
      }),
      spec: z.array(z.object({ label: z.string(), value: z.string().optional(), links: z.array(z.object({ text: z.string(), href: z.string() })).optional() })),
      actions: z.array(z.object({ text: z.string(), href: z.string() })).default([]),
    }),
});

const writing = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    description: z.string(),
    draft: z.boolean().default(false),
    /* The project page the post is listed on, by its file name. */
    project: reference('projects').optional(),
  }),
});

export const collections = { projects, writing };
