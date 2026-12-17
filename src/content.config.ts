import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Frontmatter controls the project card + detail header; the MDX body controls
// the content on the project page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      repoUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      coverImage: image().optional(),
    }),
});

const findings = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/findings' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    order: z.number().int().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, findings };
