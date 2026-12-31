# POS service

[Staff identity and deployment requirements](identity.md) come before checkout. The web controller requires external provider configuration. Store authorization and till switching are pending.

The checkout module calculates cash quotes from trusted inventory rows. Input quantities are positive whole units and prices are tax-inclusive minor units in one currency. Duplicate scans combine before the stock check. The result is a quote only. It cannot reserve stock or take payment.

Run `pnpm --filter @retail-os/service-pos test` after generation. The compliance module provides legal hold and privacy drivers required by the starter.

First verify staff invitations and store access. Then implement a tenant-scoped sale action with a required idempotency key. Recheck stock inside the transaction, record price and tax snapshots, decrement inventory and write the receipt, cash movement and outbox event together. Verify isolation, concurrent purchases of the last unit and retries after a timeout before deployment.
