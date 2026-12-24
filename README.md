# Portfolio

Personal site of David Galdamez, built with [Astro](https://astro.build). It is fully static and available in English and Spanish.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start the site at `localhost:4321` |
| `pnpm test` | Test the project search |
| `pnpm build` | Check types and content, then build to `dist/` |
| `pnpm run deploy` | Build and publish to Cloudflare |

The site is published at https://davidgaldamez.dev. Sign in once with `pnpm exec cf auth login` before deploying. If the address changes, update `site` in `astro.config.mjs` and `domains` in `cloudflare.config.ts`. The old `workers.dev` address sends visitors to the new one.

## Editing content

- **Projects:** one file each in `src/content/projects/`. To show a screenshot, put it in `src/assets/projects/` and set `image` and `imageAlt`; use `gallery` for more. A new project without a screenshot needs a drawing in `src/components/ProjectArt.astro`.
- **Experience:** one file each in `src/content/experience/`. Leave out `end` for a current job.
- **Other texts and links:** `src/lib/i18n.ts`.
- **CV:** edit `cv/en.tex` and `cv/es.tex`, then run `pnpm cv` (needs `pdflatex`) to update the PDFs in `public/`.

Every text needs `en` and `es`. The build fails if one is missing.

## How it works

- `/` sends visitors to `/en/` or `/es/` using their saved choice, then their browser language.
- `src/lib/query.ts` runs MongoDB-style filters and builds the small B+Tree shown next to the search box, modelled on [Ceiba](https://github.com/david-galdamez/ceiba).
