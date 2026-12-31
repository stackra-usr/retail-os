# Retail OS service plan

Start with **one deployed Stackra service**, [pos](pos/README.md). Dashboard, desktop and mobile are clients. A cashier's sale, tender, stock movements and receipt must commit together. Keeping them in one database lets us test that guarantee before adding network boundaries.

## Build order

| Stage | Modules in POS | Responsibility |
| --- | --- | --- |
| Current | identity, checkout, compliance | Web session adapter awaiting provider configuration.  Cash quote arithmetic and Stackra privacy drivers. No sale endpoint yet. |
| Before the first store | staff | Enforce invitations, revocation, membership and store access. See [identity gates](pos/identity.md). |
| First store | stores, access, devices, shifts | Resolve the tenant from Stackra, verify branch grants, bind a till, open a shift and record the opening float. |
| First basket | catalog, pricing, inventory | Resolve barcodes to variants, choose the store price, compute taxes and discounts, receive stock and maintain an append-only movement history. |
| First sale | checkout, sales, payments, receipts | Reprice at confirmation, take cash, post the stock movement, store immutable terms and receipt, and enqueue an audit event atomically. |
| Before live operation | returns, reconciliation, reporting | Reference original sale lines, limit cumulative refunds, record reversals, reconcile cash counted against expected cash, and report variances by shift. |
| Before offline sales | sync | Cache approved prices, queue device-scoped sale IDs, reconcile inventory conflicts and require a supervisor for exceptions. Until then, keep offline carts as drafts. |

Use Stackra's identity, tenancy, permissions, audit, queues and storage adapters where configured. Verify access on each action. Start with one store and one currency. Decide fiscal receipt requirements for the launch jurisdiction before collecting real payments. Add card terminals only with provider reconciliation and a tested recovery path for unknown outcomes.

## Evidence from Academorix
[Production workflows and acceptance scenarios](production-reference.md)

Reviewed the [Encore service tree](https://github.com/academorix/academorix-legacy/tree/c0e828e61fee2196a499d6aa780fdd88cc03bcff/services), its service summaries and selected transaction code and tests. This is an architectural comparison. No Academorix code or data is included.

- [Shop stock](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/shop/actions/stock.ts) applies movements and balances together. Use one movement path for sales, returns, receiving and counts. Require access to both stores for transfers. Separate inventory permission from payment permission in retail.
- [Stocktakes](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/shop/actions/stocktake.ts) separate counting from posting. Preserve uncounted items and reject stale counts after intervening sales until reviewed.
- [Concurrency tests](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/__tests__/concurrency.test.ts) cover different request keys for the same underlying resource. In POS test two tills buying the last item. Lock rows in stable order. Also test replay after timeout, mismatched payload on a reused key and rollback after a failed stock movement.
- [Finance](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/pay/finance) stages ledger deliveries with business writes. Keep one accounting authority, forward committed events with stable IDs and reconcile consumer retries. Never calculate a second balance from dashboard edits.
- [Front desk](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/desk/front-desk) coordinates workflows while domain owners enforce permissions. Keep the till UI thin. [Wallet](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/pay/wallet) issues passes. Store credit belongs to the financial ledger.
- [Audit](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/platform/audit) deduplicates deliveries per tenant. Store actor and business IDs, amounts and reasons without sensitive payment details.

Separate reporting when queries interfere with checkout. Separate payment integration when a provider or security boundary requires it. Add customer loyalty, purchasing, supplier accounts and workforce scheduling as retail demand warrants. Defer academy-specific domains.

## Academorix inventory

The table groups the 54 service entries by source directory. Entries identify declared services, not deployment status.

| Area | Services |
| --- | --- |
| academorix | assistant, attendance, calendar-sync, development, marketing, messaging, onboarding, people, reports, scheduling, structure, wearables |
| care | documents, medical, safety |
| comms | showcase |
| community | community |
| competitions | competition |
| desk | front-desk |
| id | identity, person-registry |
| oversight | handshake, oversight |
| pay | commerce, finance, wallet |
| planner | planner |
| platform | activity, ai, audit, config, cron-gateway, files, forms, iam, live, notifications, ocr, presence, settings, support, tenancy, verification, webhooks |
| showcase | mediaday |
| sites | site-sync, website |
| studio | studio, studio-sync |
| venue | facilities |
| vision | video-allowance, video-analysis |
| workforce | payroll, workforce |
