import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories } from './site';

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['overview', ...categories.map(({ id }) => id)] as const),
    order: z.number().int().nonnegative(),
  }),
});

export const collections = { notes };
