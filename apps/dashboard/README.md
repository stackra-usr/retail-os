<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/banners/dashboard-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="../../assets/banners/dashboard-light.svg">
    <img src="../../assets/banners/dashboard-light.svg" alt="Organza Dashboard" width="100%">
  </picture>
</p>

# Organza Dashboard

Organza merchant dashboard. Package: `@retail-os/dashboard` (will become `@organza/dashboard`).

A Vite and React 19 application using React Router 7, HeroUI v3 and Tailwind CSS v4.

## Pages

The router in `src/main.tsx` defines the overview (`/`) and these pages:

- Stores, staff and devices: `/stores`, `/staff`, `/devices`
- Catalog and stock: `/catalog`, `/stock`, `/transfers`, `/stocktakes`
- Sales and cash: `/sales`, `/receipts`, `/shifts`, `/reports`
- Customers and offers: `/customers`, `/loyalties`, `/promotions`
- Purchasing: `/suppliers`, `/purchases`
- Integrations: `/deliveries`, `/marketplace`

## Development

Start the API with `pnpm dev` at the repository root. In another terminal, also at the root:

```bash
pnpm --filter @retail-os/dashboard dev
pnpm exec stackra dev token
```

Open <http://localhost:3710> and enter the development token on the home page. The token is kept in
`sessionStorage` under `retail-os.dev-token`.

| Command                                        | Result                                  |
| ---------------------------------------------- | --------------------------------------- |
| `pnpm --filter @retail-os/dashboard dev`       | Development server on port 3710         |
| `pnpm --filter @retail-os/dashboard build`     | Static bundle in `apps/dashboard/dist/` |
| `pnpm --filter @retail-os/dashboard preview`   | Serves the built bundle on port 3710    |
| `pnpm --filter @retail-os/dashboard typecheck` | TypeScript check                        |
| `pnpm --filter @retail-os/dashboard test`      | Vitest tests with jsdom                 |
| `pnpm --filter @retail-os/dashboard lint`      | oxlint                                  |

## Structure

- `index.html` and `src/main.tsx`: browser entry and route definitions.
- `src/routes/<name>/`: `<name>.route.ts` and the page `<name>.tsx`.
- `src/components/<name>/`: panel shell, tables, forms and other shared components, with tests in
  `__tests__/`.
- `src/functions/`: HTTP requests and selected-store state.
- `src/styles/app.css`: Tailwind CSS and HeroUI styles.

To add a page, create its folder under `src/routes/` and register the page in `src/main.tsx`.

## Deployment

`dist/` can be hosted as Cloudflare Workers static assets or on Cloudflare Pages. Because the app
uses browser routes, configure a fallback to `index.html`.

The dashboard is deployed as the Cloudflare Worker `retail-os-dashboard` at
<https://app.figentra.store>. [`wrangler.jsonc`](wrangler.jsonc) names the Worker, sets
`compatibility_date` to `2026-12-01`, and sets `not_found_handling` to `single-page-application`.
Build it for production with
`VITE_API_ORIGIN=https://api.figentra.store/pos pnpm --filter @retail-os/dashboard build`.

`src/functions/api-origin.function.ts` reads the build-time `VITE_API_ORIGIN` and falls back to
`http://localhost:4000` when it is unset. The dashboard's requests use paths such as `/app/stores`
and add no `/pos` prefix, so the production origin includes it. The dashboard uses the local
development token. Complete [hosted identity setup](../../services/pos/identity.md) before the
hosted dashboard can sign users in. Requests are direct `fetch` calls in
`src/functions/api-get.function.ts` and `src/functions/api-send.function.ts`. Write requests include
an `idempotency-key` header.

---

[Back to Organza](../../README.md) · [Coding rules](AGENTS.md) ·
[Brand kit](../../assets/brand/organza/README.md)
