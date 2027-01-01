# Organza services

| Service                                | Owns                                                                                        | Does not own                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [POS](pos/README.md)                   | Staff sessions, stores, tills, merchandise, transactions and reporting                      | Third-party credentials and vendor callbacks              |
| [Integrations](integrations/README.md) | App marketplace, installations, merchant consent, vendor connections and webhook deliveries | Direct writes to POS tables and execution of partner code |

Both are Stackra services backed by PostgreSQL. They run on Node locally and are deployed as
Cloudflare Workers, reaching Neon PostgreSQL through Hyperdrive behind the
[API gateway](https://api.figentra.store/healthz). The dashboard, desktop till and mobile app are
clients.

## Boundaries

- Use generated clients and committed events between services.
- Keep sales, stock updates, payments, cash movements and receipts in one database transaction for
  cash checkout.
- Keep partner code outside both services.
- A vendor outage must not roll back a completed cash sale.

A completed sale writes an outbox record in POS. Integrations records webhook deliveries for active
installations.

## Development

Run from the repository root:

```bash
pnpm dev
pnpm --filter @retail-os/service-pos test
pnpm --filter @retail-os/service-integrations test
pnpm test:int   # PostgreSQL in Docker
```

## Related documents

- [Staff identity and launch checks](pos/identity.md)
- [Operations runbook](operations.md)
- [Production reference derived from Academorix](production-reference.md), which records
  architectural comparisons only; no Academorix code or data is included.
- [Handover and current priorities](../HANDOVER.md)

## Evidence from Academorix

[Production workflows and acceptance scenarios](production-reference.md)

Reviewed the
[Encore service tree](https://github.com/academorix/academorix-legacy/tree/c0e828e61fee2196a499d6aa780fdd88cc03bcff/services),
its service summaries and selected transaction code and tests. This is an architectural comparison.
No Academorix code or data is included.

- [Shop stock](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/shop/actions/stock.ts)
  applies movements and balances together. Use one movement path for sales, returns, receiving and
  counts. Require access to both stores for transfers. Separate inventory permission from payment
  permission in retail.
- [Stocktakes](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/shop/actions/stocktake.ts)
  separate counting from posting. Preserve uncounted items and reject stale counts after intervening
  sales until reviewed.
- [Concurrency tests](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/__tests__/concurrency.test.ts)
  cover different request keys for the same underlying resource. In POS test two tills buying the
  last item. Lock rows in stable order. Also test replay after timeout, mismatched payload on a
  reused key and rollback after a failed stock movement.
- [Finance](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/pay/finance)
  stages ledger deliveries with business writes. Keep one accounting authority, forward committed
  events with stable IDs and reconcile consumer retries. Never calculate a second balance from
  dashboard edits.
- [Front desk](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/desk/front-desk)
  coordinates workflows while domain owners enforce permissions. Keep the till UI thin.
  [Wallet](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/pay/wallet) issues
  passes. Store credit belongs to the financial ledger.
- [Audit](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/platform/audit)
  deduplicates deliveries per tenant. Store actor and business IDs, amounts and reasons without
  sensitive payment details.

Separate reporting when queries interfere with checkout. Separate payment integration when a
provider or security boundary requires it. Add customer loyalty, purchasing, supplier accounts and
workforce scheduling as retail demand warrants. Defer academy-specific domains.

## Academorix inventory

The table groups the 54 service entries by source directory. Entries identify declared services, not
deployment status.

| Area         | Services                                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| academorix   | assistant, attendance, calendar-sync, development, marketing, messaging, onboarding, people, reports, scheduling, structure, wearables               |
| care         | documents, medical, safety                                                                                                                           |
| comms        | showcase                                                                                                                                             |
| community    | community                                                                                                                                            |
| competitions | competition                                                                                                                                          |
| desk         | front-desk                                                                                                                                           |
| id           | identity, person-registry                                                                                                                            |
| oversight    | handshake, oversight                                                                                                                                 |
| pay          | commerce, finance, wallet                                                                                                                            |
| planner      | planner                                                                                                                                              |
| platform     | activity, ai, audit, config, cron-gateway, files, forms, iam, live, notifications, ocr, presence, settings, support, tenancy, verification, webhooks |
| showcase     | mediaday                                                                                                                                             |
| sites        | site-sync, website                                                                                                                                   |
| studio       | studio, studio-sync                                                                                                                                  |
| venue        | facilities                                                                                                                                           |
| vision       | video-allowance, video-analysis                                                                                                                      |
| workforce    | payroll, workforce                                                                                                                                   |

Back to [Organza](../README.md).
