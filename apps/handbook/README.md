<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/banners/handbook-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="../../assets/banners/handbook-light.svg">
    <img src="../../assets/banners/handbook-light.svg" alt="Organza Handbook" width="100%">
  </picture>
</p>

# Organza Handbook

The Organza product handbook. Package: `@retail-os/handbook` (will become `@organza/handbook`).

A [Fumadocs](https://fumadocs.dev) documentation site. `stackra gen` assembles the site into
`.stackra/site/`, which is gitignored and should not be edited. The build prerenders the site with
server-side rendering disabled.

## Content

| Path                                                                      | Holds                                                                  |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/config/docs.config.ts`                                               | Site name, colours, logo, favicon and navigation                       |
| `src/docs/index.mdx`                                                      | Home page                                                              |
| `src/docs/quickstart.mdx`, `src/docs/pos.mdx`, `src/docs/marketplace.mdx` | Quickstart, POS and marketplace pages                                  |
| `src/assets/`                                                             | Favicon and light and dark logos; reference assets as `/assets/<path>` |

## Development

| Command                                    | Result                                                          |
| ------------------------------------------ | --------------------------------------------------------------- |
| `pnpm --filter @retail-os/handbook dev`    | Development server at <http://localhost:3334>                   |
| `pnpm --filter @retail-os/handbook build`  | Generates and prerenders the site                               |
| `pnpm --filter @retail-os/handbook lint`   | Generates, builds and checks internal links, images and anchors |
| `pnpm --filter @retail-os/handbook format` | Formats files with oxfmt                                        |

## Adding a page

Create an `.mdx` file under `src/docs/` and list it, or its folder, in a group of
`src/config/docs.config.ts`. Generation fails if a page is not listed, a listed page does not exist,
an asset is unused, or `src/` contains `docs.json` or `README.md`. Reusable MDX snippets can go in
`src/snippets/`; that folder does not currently exist.

## Deployment

The static site is `apps/handbook/.stackra/site/build/client/`. It is deployed as the Cloudflare
Worker `retail-os-handbook`, which serves those static assets and needs no backend, environment
variables or secrets. [`wrangler.jsonc`](wrangler.jsonc) names the Worker, sets `compatibility_date`
to `2026-12-01`, and sets `not_found_handling` to `404-page`.

Live site: <https://docs.figentra.store>

---

[Back to Organza](../../README.md) · [Coding rules](AGENTS.md) ·
[Brand kit](../../assets/brand/organza/README.md)
