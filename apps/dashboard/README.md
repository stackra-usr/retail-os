# @retail-os/dashboard

Retail OS merchant dashboard.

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

`src/functions/api-origin.function.ts` currently returns `http://localhost:4000`, and the dashboard
uses the local development token. Change the API origin and complete
[hosted identity setup](../../services/pos/identity.md) before deploying a working dashboard.
Requests are direct `fetch` calls in `src/functions/api-get.function.ts` and
`src/functions/api-send.function.ts`. Write requests include an `idempotency-key` header.

See [AGENTS.md](AGENTS.md) for coding rules. Back to [Retail OS](../../README.md).
