# Merchant storefront

The [landing site](https://figentra.store) and www redirect are live. The storefront Worker has a
separate D1 projection and a POS service binding. Its route on api.figentra.store covers only
/manage/*. The API gateway owns existing service traffic.

## Publishing

The dashboard's /storefront screen reads the selected store, owner permission and currency from the
POS service. A missing permission denies management. Publish or refresh replaces the public catalog
in one D1 batch with active, available products. A failure rolls back the batch. Changes are
owner-triggered. No background process copies bearer tokens. Re-publish after price or stock
changes. The public catalog currently displays up to 100 items.

Each merchant chooses a unique, stable slug under figentra.store. Reserved hosts and nested names
cannot be claimed. Custom hosts require a merchant TXT challenge, the provider record, and active
SSL. The scheduled check runs every ten minutes. Verified leases expire after twelve hours without
renewal. Domain removal disables serving before provider deletion.

## Checkout

The cart uses server-side prices. Checkout records an unpaid pickup request and gives the shopper a
private tracking code. A retry of the same request cannot create a second order. The dashboard queue
supports ready, declined and collected transitions. Recheck stock and finalize payment at the till.
Pickup requests do not capture money, reserve POS inventory or issue fiscal receipts.

## Deployment and verification

- Apply schema.sql, catalog.sql, checkout.sql and domains.sql once, in that order, to a new D1
  database. These have been applied to retail-os-storefront. Never replay the initial migration on a
  live database.
- Run each of worker.test.mjs, main.test.mjs and domains.test.mjs with Node 24. These use SQLite and
  simulated providers. Verify the POS selected-store response includes canManageStorefront and
  currency before merchant onboarding.
- Configure Cloudflare for SaaS fallback routing, a verified CNAME target and the CF_SAAS_TOKEN
  Worker secret scoped to custom hostnames. Keep custom domains disabled without this access. The
  dashboard never receives the secret.
- Before enabling merchant traffic, verify wildcard DNS and TLS in staging. Protect the apex, www,
  api, app, docs and auth destinations and existing DNS records. Test two shops, unknown hosts,
  revoked domains, authorized publication and pickup fulfillment. Do not send traffic to an
  unverified shop.
- Verify PostgreSQL migration state before deploying new backend bundles. Validate scheduler success
  in Workers Logs separately from HTTP health checks. The storefront refresh trigger is independent
  of both backend schedulers.
