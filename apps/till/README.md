# @retail-os/till

Retail OS cashier till.

An Electron desktop application. The main process is in `src/main.ts`; the cashier interface is in
`src/renderer/`. The renderer uses context isolation and sandboxing, with Node integration disabled
(`src/window-options.ts`).

## Panels

- **Setup**: store a local token, enroll the till, and enroll or switch staff with a PIN.
- **Shift**: open and close shifts.
- **Sale**: scan items into the basket and take cash.
- **Drawer**: record drawer cash movements.
- **Receipts**: reprint a receipt.
- **Refunds**: refund a sale.

The renderer calls `http://localhost:4000` (`src/renderer/till.js`). The content security policy in
`src/renderer/index.html` allows connections only to the app itself and that address.

## Development

`pnpm-workspace.yaml` already sets `electron: true` under `allowBuilds`, which allows Electron's
postinstall to download its binary.

From the repository root, start the API with `pnpm dev`, then run:

| Command                                   | Result                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `pnpm --filter @retail-os/till dev`       | Builds the main process and starts Electron                                                |
| `pnpm --filter @retail-os/till start`     | Starts Electron with the existing build                                                    |
| `pnpm --filter @retail-os/till build`     | Builds `apps/till/dist/main.mjs` with tsdown                                               |
| `pnpm --filter @retail-os/till package`   | Builds and packages the desktop app into `apps/till/release/` using `electron-builder.yml` |
| `pnpm --filter @retail-os/till typecheck` | TypeScript check                                                                           |
| `pnpm --filter @retail-os/till test`      | Vitest tests                                                                               |
| `pnpm --filter @retail-os/till lint`      | oxlint                                                                                     |

The till is distributed as a desktop application and is not hosted on Cloudflare.

See [AGENTS.md](AGENTS.md) for coding rules. Back to [Retail OS](../../README.md).
