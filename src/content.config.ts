import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const plateSchema = z.object({
  code: z.string(),
  title: z.string(),
  drawingType: z.string(),
  ratio: z.enum(['16:10', '4:3', '3:2']),
  scale: z.string(),
  src: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string(),
  alt: z.string(),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    order: z.number().int().min(1),
    title: z.string(),
    subtitle: z.string(),
    category: z.enum(['Civic', 'Residential', 'Adaptive Reuse', 'Physical Model']),
    year: z.string(),
    status: z.string(),
    location: z.string(),
    area: z.string(),
    scale: z.string(),
    role: z.string(),
    tools: z.array(z.string()),
    summary: z.string(),
    homeSpan: z.enum(['wide', 'standard']),
    coverPlate: plateSchema,
    plates: z.array(plateSchema).min(3),
    programTable: z
      .array(
        z.object({
          zone: z.string(),
          space: z.string(),
          area: z.string(),
          note: z.string(),
        }),
      )
      .optional(),
  }),
});

export const collections = { projects };
