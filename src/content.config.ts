import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "zod";

const legal = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/legal" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    path: z.string().startsWith("/"),
    intro: z.string(),
    updated: z.string(),
    heading: z.string().optional(),
    contactEmail: z.email().optional(),
  }),
});

export const collections = { legal };
