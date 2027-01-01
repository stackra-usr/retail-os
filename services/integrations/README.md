# @retail-os/service-integrations

Marketplace listings, merchant consent, vendor connections and webhook delivery.

This Stackra service targets Node and PostgreSQL. It communicates with [POS](../pos/README.md)
through generated clients and committed events, and does not write directly to POS tables. A vendor
outage must not prevent a cash sale from committing.

## Implemented operations

| Module          | Operations                                        |
| --------------- | ------------------------------------------------- |
| `publishers`    | Submit a publisher                                |
| `marketplace`   | Submit, review and list marketplace listings      |
| `consent`       | Grant consent for specific permissions and stores |
| `installations` | Install, list, check and revoke installations     |
| `connections`   | Bind a credential reference to an installation    |
| `deliveries`    | Record webhook deliveries and handle retries      |

The service also contains `oauth`, `subscriptions`, `extensions` and `roles` modules. Live OAuth
token exchange, vendor calls and signed webhook dispatch are not connected to hosted providers. See
[HANDOVER.md](../../HANDOVER.md).

## Rules

- An installation requires a published listing and current consent.
- New major versions or added scopes require a new consent grant.
- Revoking an installation is terminal and clears its credential reference. Later installation
  checks deny access.
- Delivery retries keep the same event ID. A retry is cancelled if the installation is no longer
  active.
- Store credential references only, never token values, in listing and installation records.
- Partner applications run externally. Never execute uploaded partner code in either service.

The first planned partner scenario is a bookkeeping app with `sales.read` access to one store,
subscribed to `sale.completed`. An owner approves the installation; a cashier cannot install it.

The generated API contract is [openapi.json](openapi.json).

## Development

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm gen
pnpm --filter @retail-os/service-integrations test
pnpm --filter @retail-os/service-integrations test:coverage
pnpm --filter @retail-os/service-integrations test:wiring
pnpm --filter @retail-os/service-integrations test:int   # requires Docker
pnpm --filter @retail-os/service-integrations typecheck
```

See [AGENTS.md](AGENTS.md) for coding rules and [operations](../operations.md) for pilot checks.

Back to [Retail OS](../../README.md).
