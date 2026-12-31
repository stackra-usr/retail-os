# POS service

[Staff identity and deployment requirements](identity.md) come before checkout. Public staging and
production identity settings are validated without credentials. Organizations, stores, invitations,
grants, store selection and till enrollment are persisted behind tenant row policies. Live ZITADEL
sign-in is still unverified.

Cash checkout persists products, stock, shifts, sales, receipts, refunds and payment attempts.
A cash sale can apply an active promotion, attach a customer and earn loyalty points from the
checkout setting `loyaltyMinorPerPoint`. Catalog list, demo catalog seed, stock receive, customers,
marketing consent, promotions, loyalty, suppliers, purchase orders, transfers, stocktakes, drawer
cash, sale outbox, net sales, ledger journals and device sequence recovery are persisted actions
and queries. Prices and tax stay on trusted catalog rows. Hosted ZITADEL stays deferred: while the
staging issuer ends in `.invalid`, `GET /api/auth/mock` describes the local development token.

Run `pnpm --filter @retail-os/service-pos test` after generation. The compliance module provides
legal hold and privacy drivers required by the starter.

Verify staff invitations and store access against a live provider before exposing business actions
outside this machine. Isolation, last-unit contests and lost-response replay still need Postgres.
