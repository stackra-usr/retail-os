# @retail-os/handbook

Retail OS product handbook.

A [Fumadocs](https://fumadocs.dev) documentation site. You write the source; `stackra gen` assembles
the Fumadocs site into `.stackra/site/` (gitignored, never edited).

| Path                        | Holds                                                              |
| --------------------------- | ------------------------------------------------------------------ |
| `src/config/docs.config.ts` | the site: name, colours, logo, favicon, tabs and navigation        |
| `src/docs/`                 | every page; `src/docs/guides/x.mdx` is served at `/guides/x`       |
| `src/assets/`               | images, logos, favicon; a page references them as `/assets/<path>` |
| `src/snippets/`             | reusable MDX snippets                                              |

Dev uses port 3334 (http://localhost:3334).

| Command       | Does                                                        |
| ------------- | ----------------------------------------------------------- |
| `pnpm dev`    | gen in watch mode, then React Router dev in `.stackra/site` |
| `pnpm build`  | gen, then a React Router prerender of the Fumadocs site     |
| `pnpm lint`   | gen, build, then internal link, image and anchor checks     |
| `pnpm format` | `oxfmt --write .` (`pnpm format:check` verifies)            |

Add a page: create the `.mdx` under `src/docs/`, then list it (or its folder,
`{ folder: "guides" }`) in a group of `src/config/docs.config.ts`. Gen refuses a page no group
lists, a listed page that does not exist, an asset no page references, and a `docs.json` or
`README.md` under `src/`. Deploy: Runway's Cloudflare Workers provider serves the prerendered
Fumadocs site.
