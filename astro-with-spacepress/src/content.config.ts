import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const sessions = defineCollection({
  loader: glob({ base: "./content/sessions", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    speaker: z.string(),
    startTime: z.string(),
    location: z.string().optional(),
  }),
});

export const collections = { sessions };
