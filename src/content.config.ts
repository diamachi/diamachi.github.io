import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { tagSlug } from './utils/url';

const tags = z
  .array(
    z
      .string()
      .trim()
      .refine((label) => tagSlug(label).length > 0, {
        message: 'Each tag needs an English letter or digit for its archive URL.',
      }),
  )
  .default([]);

// Frontmatter controls the project card + detail header; the MDX body controls
// the content on the project page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      tags,
      repoUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      coverImage: image().optional(),
    }),
});

const findings = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/findings' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      cover: z.object({ src: image(), alt: z.string().min(1) }).optional(),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date().optional(),
      tags,
      order: z.number().int().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, findings };
