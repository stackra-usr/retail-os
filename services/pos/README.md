# POS service

[Staff identity and deployment requirements](identity.md) come before checkout. Public staging and
production identity settings are validated without credentials. Organizations, stores, invitations,
grants, store selection and till enrollment are persisted behind tenant row policies. Live ZITADEL
sign-in is still unverified.

Cash checkout persists products, stock, shifts, sales, receipts, refunds and payment attempts.
Catalog list, stock receive, customers, promotions, loyalty, suppliers, purchase orders, transfers,
stocktakes, net sales, ledger journals and device sequence recovery are persisted actions and
queries. Prices and tax stay on trusted catalog rows.

Run `pnpm --filter @retail-os/service-pos test` after generation. The compliance module provides
legal hold and privacy drivers required by the starter.

Verify staff invitations and store access against a live provider before exposing business actions
outside this machine. Isolation, last-unit contests and lost-response replay still need Postgres.
