# Retail OS services

| Stackra service                        | Owns                                                                              | Excludes                                                |
| -------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [POS](pos/README.md)                   | Staff session entry, stores, tills, merchandise, transactions and reporting       | Third-party credentials and vendor callbacks            |
| [Integrations](integrations/README.md) | App marketplace, installations, merchant consent, vendor connections and webhooks | Direct writes to POS tables and processing partner code |

Both are Node-targeted Stackra members. Dashboard, desktop and mobile are clients. Use generated
clients and committed events between services. Keep sales, stock updates, payments, cash movements
and receipts in one database transaction for cash checkout. External card charges require recovery
by provider attempt ID.

## Implementation status

The modules below have initial domain rules. Rules alone grant no access and persist no
transactions. The identity adapter still requires a configured provider. Use the
[staff release checks](pos/identity.md) before exposing business actions.

| Stage       | POS modules                                                       | Next integration                                                                      |
| ----------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Access      | identity, organizations, staff, access, stores, audit, compliance | Hosted sign-in, invitation lifecycle, tenant isolation, store grants and audit events |
| Till        | devices, shifts, reconciliation                                   | Enroll hardware, switch individual users and close drawers with independent review    |
| Basket      | catalog, pricing, promotions, tax, checkout                       | Resolve barcode, apply eligible offers and quote authoritative prices                 |
| Stock       | inventory, transfers, stocktakes                                  | Lock variants, append movements and reconcile counts                                  |
| Transaction | sales, payments, receipts, returns, finance                       | Post cash sales atomically, reconcile card attempts and preserve refund history       |
| Operations  | sync, reporting, customers, loyalty, suppliers, purchasing        | Persist offline replay keys, read models, consent, balances and purchase orders       |

See the [marketplace service](integrations/README.md) for publishing, merchant connection flows and
permission checks. A first partner should receive read-only sale events for one authorized store.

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
