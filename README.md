# Portfolio

Personal site of David Galdamez, built with [Astro](https://astro.build). Its pages are static and available in English and Spanish. A chat answers questions about the projects and experience through a small MCP server.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start the site at `localhost:4321` |
| `pnpm test` | Test the project search and the MCP tools |
| `pnpm build` | Check types and content, then build the pages and the Worker |
| `pnpm preview` | Run the build locally as Cloudflare does |
| `pnpm run deploy` | Build and publish to Cloudflare |

The site is published at https://davidgaldamez.dev. Sign in once with `pnpm exec cf auth login` before deploying. If the address changes, update `site` in `astro.config.mjs`, `domains` in `cloudflare.config.ts` and `public/start.js`. The old `workers.dev` address sends visitors to the new one.

Do not use `cf deploy dist`: it is only for sites without server code.

## Editing content

- **Projects:** one file each in `src/content/projects/`. To show a screenshot, put it in `src/assets/projects/` and set `image` and `imageAlt`; use `gallery` for more. A new project without a screenshot needs a drawing in `src/components/ProjectArt.astro`.
- **Experience:** one file each in `src/content/experience/`. Leave out `end` for a current job.
- **Other texts and links:** `src/lib/i18n.ts`.
- **CV:** edit `cv/en.tex` and `cv/es.tex`, then run `pnpm cv` (needs `pdflatex`) to update the PDFs in `public/`.

Every text needs `en` and `es`. The build fails if one is missing.

## How it works

- `/` sends visitors to `/en/` or `/es/` using their saved choice, then their browser language.
- `src/lib/query.ts` runs MongoDB-style filters and builds the small B+Tree shown next to the search box, modelled on [Ceiba](https://github.com/david-galdamez/ceiba).

## Chat and MCP server

The chat uses [AI Connect](https://github.com/tensorpass/aiconnect), TensorPass's open SDK. Each answer runs on the visitor's own AI account, or on a few free answers from TensorPass, so the site holds no provider key.

```
question → visitor's AI → tool call → /api/mcp → src/content → answer
```

- **Server:** `src/pages/api/mcp.ts`, stateless Streamable HTTP. It is the only route that runs on the Worker. It rejects other sites' origins, bodies over 16 KB and more than about 60 requests a minute from one address.
- **Tools:** `list_projects`, `get_project`, `get_experience` and `get_profile`, all read-only and in both languages. They read the same content as the pages, so editing a project also updates the chat.
- **Chat:** `src/components/Chat.astro` is only a button. React and the chat in `src/chat/` load when someone reaches for it.
- **Spanish:** AI Connect does not include it, so `src/chat/es.ts` holds those texts.
- **Site key:** `TENSORPASS_SITE_KEY`, in `.env` locally (see `.env.example`) and in the build variables on Cloudflare. The build fails without it. It is public: browsers receive it with the chat.
- **Security:** headers are in `public/_headers` and the content policy in `astro.config.mjs`. The policy blocks inline scripts, so put them in a file.

Any MCP client can connect to `https://davidgaldamez.dev/api/mcp`.
