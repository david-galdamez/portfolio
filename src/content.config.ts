import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Every text needs both languages: the build fails if one is missing.
const both = z.object({ en: z.string(), es: z.string() });

const projects = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      name: both,
      // One short line that makes people want to read the summary.
      hook: both,
      summary: both,
      role: both,
      status: both,
      // Fields the search box can filter by.
      lang: z.enum(["Go", "Rust", "TypeScript"]),
      type: z.enum(["product", "systems"]),
      tech: z.array(z.string()),
      // A real screenshot. Without one, the drawing in ProjectArt.astro is used.
      image: image().optional(),
      imageAlt: both.optional(),
      // More screenshots for the detail page.
      gallery: z.array(z.object({ image: image(), alt: both })).default([]),
      galleryNote: both.optional(),
      links: z.array(z.object({ label: both, url: z.url() })).default([]),
      intro: both,
      points: z.array(z.object({ title: both, text: both })),
    }),
});

const experience = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/experience" }),
  schema: z.object({
    company: both,
    role: both,
    start: z.string().regex(/^\d{4}-\d{2}$/),
    end: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    // Text between ** gets the highlighter.
    points: z.array(both),
  }),
});

export const collections = { projects, experience };
