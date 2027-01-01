<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/banners/pos-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="../../assets/banners/pos-light.svg">
    <img src="../../assets/banners/pos-light.svg" alt="Organza POS service" width="100%">
  </picture>
</p>

# Organza POS service

Organza point of sale and checkout. Package: `@retail-os/service-pos` (will become `@organza/service-pos`).

`@retail-os/service-pos` is a Stackra service targeting Node and PostgreSQL.

## Modules

| Area                 | Modules under `src/modules/`                                                             | Responsibilities                                                           |
| -------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Access               | `identity`, `organizations`, `staff`, `access`, `stores`, `roles`, `audit`, `compliance` | Organizations, stores, invitations, store grants, authentication and audit |
| Till                 | `devices`, `shifts`, `reconciliation`                                                    | Device enrollment, staff PINs, staff switching, shifts and drawer cash     |
| Catalog and checkout | `catalog`, `pricing`, `promotions`, `tax`, `checkout`                                    | Products, barcode lookup, promotions and cash quotes                       |
| Stock                | `inventory`, `transfers`, `stocktakes`                                                   | Stock receiving, movements, transfers and stocktakes                       |
| Transactions         | `sales`, `payments`, `receipts`, `returns`, `finance`                                    | Sales, payment attempts, receipts, refunds and ledger journals             |
| Operations           | `sync`, `reporting`, `customers`, `loyalty`, `suppliers`, `purchasing`                   | Device sync, net sales, customers, loyalty, suppliers and purchase orders  |

Finalizing a cash sale writes the sale, its lines, tender, stock changes, drawer movement, receipt,
audit record and outbox message together. An identical request key replays the earlier result; a
changed payload with the same key is rejected. A cash sale can apply a promotion, attach a customer
and earn loyalty points. Prices and tax come from catalog data and checkout settings in
`src/config/checkout.config.ts`. Tenant-owned tables use row-level security policies.

The generated API contract is [openapi.json](openapi.json). Database migrations are in each module's
`database/migrations/` folder.

## Development

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm gen
pnpm dev                                  # local gateway at http://localhost:4000
pnpm --filter @retail-os/service-pos test
pnpm --filter @retail-os/service-pos typecheck
pnpm --filter @retail-os/service-pos test:int   # requires Docker
```

Run `pnpm gen` after changing a declaration and commit the updated `stackra.manifest.json` and
`openapi.json`. See [AGENTS.md](AGENTS.md) for coding rules. The normal build does not emit a
service bundle; the service runtime builds the service at deployment.

## Deployment

The hosted service is declared under `targets.cloudflare-workers` in the
[root Runway configuration](../../runway.yaml). Its Worker name is
`retail-os-pos-{environment}`. The API gateway routes `/pos` to this service, and the service
connects to Neon PostgreSQL through Cloudflare Hyperdrive. See
[Deploy with Runway](../../README.md#deploy-with-runway).

## Identity and release status

`/api/auth` handles login, callback, session and logout. While the issuer in
[identity/staging.settings.yaml](identity/staging.settings.yaml) contains `.invalid`, or that file
cannot be read, `GET /api/auth/mock` describes the local development token.

Hosted ZITADEL requires `IDENTITY_BFF_CLIENT_SECRET`, `IDENTITY_BFF_COOKIE_KEY` and
`IDENTITY_IDP_ADMIN_TOKEN`, declared in [runway.yaml](runway.yaml). Validate public settings with:

```bash
node scripts/validate-identity-settings.mjs --require-complete
```

Live ZITADEL sign-in is not configured or verified. Read [identity.md](identity.md) before exposing
business actions, and [the operations runbook](../operations.md) before a pilot.

---

[Back to Organza](../../README.md) · [Coding rules](AGENTS.md) · [Brand kit](../../assets/brand/organza/README.md)
