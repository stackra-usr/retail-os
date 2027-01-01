# Retail OS handover

**Public sites** — [Organza](https://figentra.store) is live. The
[storefront rollout](apps/storefront/README.md) covers owner publication, merchant domains and
unpaid pickup requests. The storefront management route and D1 schema are deployed. Merchant
traffic, provider access and live POS owner verification remain release gates.

**Backend** — Generated POS and integrations wiring now includes SchedulerService. Verify PostgreSQL
migrations before replacing live services and confirm scheduled executions in Cloudflare logs. HTTP
health alone does not verify the scheduler.

**Till and payments update** — [Merchant payments decision](services/merchant-payments.md). The
rebuilt till has a demo roster. Online checkout requires an injected authenticated shift. Card and
split checkout remain disabled. The historical notes below predate this change.

**Repository** [stackra-usr/retail-os](https://github.com/stackra-usr/retail-os) · **Branch**
`cursor/complete-pos-surfaces-6ba0` · **Reviewed code**
[3159f77](https://github.com/stackra-usr/retail-os/commit/3159f77) plus this branch

**Start here.** Retail OS has two Stackra backend services and four client members: dashboard, till,
staff and a Fumadocs handbook. Staff access, cash checkout, marketplace consent and the remaining
store operations have persisted actions and queries. Client pages read and write those APIs. Hosted
ZITADEL stays deferred behind the local identity stand-in and the development token. The next
observable outcome is an owner using that local token, opening the dashboard against a seeded store,
and completing one cash sale on the till.

## Product direction and decisions

Build commercial retail software on Stackra. Start with the web dashboard and a working cashier
flow, then prove desktop hardware and mobile usage. Keep the shared business logic on the server.
Use Framework Brain for architectural research. Aether and Oxblood remain independent experiments.
Their compiler tests do not establish Retail OS readiness.

| Decision                            | Reason and consequence                                                                                                                                                                                                                                                                                                             |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stackra TypeScript monorepo         | Use its contracts, generated wiring, actions, IAM, tenancy and Runway. Avoid a second backend framework. The project originated from [Stackra minimal](https://github.com/stackra-inc/stackra-template/tree/b8275c6).                                                                                                              |
| Two deployment boundaries           | POS owns the cash transaction. Integrations owns external connections and delivery. A vendor outage must not roll back a completed cash sale. Use published events and generated clients across this boundary.                                                                                                                     |
| Hosted ZITADEL via Stackra Identity | Invite-only staff, individual accounts on shared tills and quick switching after enrollment. [ADR 0206](https://github.com/stackra-inc/stackra/blob/ad1a2b8a/apps/docs/src/docs/adr/0206-zitadel-is-the-identity-provider-and-stackra-identity-is-provider-neutral.mdx) superseded the older Better Auth choice.                   |
| Cloudflare-first target             | Both packages currently declare Node. Validate Workers compatibility, bindings and driver support per service before changing runtime. PostgreSQL through Hyperdrive is the proposed central store. Consider Queues for delivery, R2 for files and Durable Objects for coordination only where needed. No deployment was verified. |
| Web first                           | Clients are a React dashboard, an Electron till, an Expo staff app and a Fumadocs handbook. Arabic, RTL, keyboard operation, screen readers and real store devices belong in acceptance testing.                                                                                                                                   |
| Offline behavior                    | The confirmed baseline is offline drafts with online confirmation. Offline cash sales are a proposed retail extension requiring explicit policy and reconciliation. Keep cards online unless a certified provider supports the relevant offline flow.                                                                              |

## What is in the repository

Read [workspace guidance](AGENTS.md), [service map](services/README.md),
[POS rules](services/pos/AGENTS.md) and [integrations rules](services/integrations/AGENTS.md) before
editing. The [root Runway file](runway.yaml) owns product and environment defaults. Each member has
its own Runway file, package declaration, generated manifest and OpenAPI projection.

### POS · 31 modules

| Modules                                                    | Current evidence                                                                                                                                                                                                                                                     | Missing for production                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| identity, compliance                                       | [Browser controller](services/pos/src/modules/identity/raw/auth.controller.ts), session tests with synthetic issuer, public staging/production YAML settings and a validator                                                                                         | Live ZITADEL projects, secret-store values, session revocation and retention checks        |
| organizations, stores, staff, access, audit                | Tenant-owned models, invitations, grants, store list/selection, owner bootstrap action and fail-closed access rules                                                                                                                                                  | Live IAM snapshots, non-owner RLS proof on Postgres, and verified session-to-staff binding |
| devices, shifts, reconciliation                            | Device enrollment, hashed secrets, hashed staff PINs, idle lock, switch, revocation, shift float, drawer cash-in/cash-out, close and second-approver variance review                                                                                                 | Hardware binding and live drawer counts                                                    |
| catalog, pricing, promotions, tax, checkout                | Persisted products, barcode scan, product list with stock, promotion records with half-open windows applied on the cash sale path, checkout settings, inclusive tax arithmetic and [cash quotes](services/pos/src/modules/checkout/functions/quote-cash.function.ts) | Location-specific tax policy and a live catalog seed                                       |
| inventory, transfers, stocktakes                           | Locked stock rows, version checks, sale and refund movements, receiving, two-store transfers, stocktake start/count/post, list queries and negative-stock rejection                                                                                                  | Contested last-unit proof on Postgres                                                      |
| sales, payments, receipts, returns, finance                | Atomic cash-sale commit with optional customer and promotion, fingerprint replay, receipt identity, refund limits, persisted payment attempts, sale list and balanced ledger journals                                                                                | Payment provider, fiscal receipts, reversals, reconciliation and accounting exports        |
| sync, reporting, customers, loyalty, suppliers, purchasing | Device sequence cursor recovery, net sales, customer records with marketing consent updates, loyalty earn/redeem/read, supplier approval, purchase-order list and receiving                                                                                          | Conflict handling on a disconnected till, and a live purchasing seed                       |

The temporary root register prototype and template notes were deliberately removed in
[d564a4c](https://github.com/stackra-usr/retail-os/commit/d564a4c). No live SQLite register remains.
Keep business logic in the service. Add device storage only with a defined sync contract.

### Integrations · 11 modules

[Marketplace design](services/integrations/README.md) covers publishers, marketplace, consent,
installations, oauth, connections, subscriptions, deliveries and extensions. Publishers and listings
are global catalog rows. Consent grants and installations are tenant-owned. Review, consent,
install, live check, revoke, installation listing and credential-reference binding are persisted
actions and queries. Policy tests still use trusted facts. Live OAuth tokens, vendor calls and a
sandbox remain unbound.

### Clients

| Member                      | Current evidence                                                                                                                                                                                                | Missing for production                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [dashboard](apps/dashboard) | HeroUI panel shell, overview widgets, local token bootstrap, store selection, catalog seed and write forms for every store resource, plus staff, devices, receipts, loyalty, deliveries and sale outbox handoff | Hosted ZITADEL session and generated API client            |
| [till](apps/till)           | Sandboxed Electron cashier desk with Setup, Shift, Sale, Drawer, Receipts and Refunds panels against the local POS API                                                                                          | Printer, scanner, drawer hardware and a packaged installer |
| [staff](apps/staff)         | Expo tabs for stores, stock, receive, sales, scan, customers and settings, with store detail navigation and the local development token                                                                         | Secure storage, hosted sign-in and device builds           |
| [handbook](apps/handbook)   | Fumadocs Quickstart, POS and marketplace pages                                                                                                                                                                  | Published docs site                                        |

First partner scenario: a reviewed bookkeeping app requests read-only sales for one authorized
store. An owner approves it. One committed sale generates a minimal signed event. Retry the same
event ID on timeout. Revoke the app before a retry and prove delivery stops. A new scope or major
release requires fresh consent.

- Merchant admin approves exact scopes and stores. Verify current publisher, installation, grant,
  tenant, store and IAM access on every call and retry.
- Store only credential references. Bind the hosted connection store and vault, use Stackra Webhooks
  and bound retries, and audit rotation and revocation.
- Keep partner code outside backend processes. Third-party apps run externally. UI extensions need a
  real isolated renderer. The dashboard lists published apps and installations.

## Milestone 1 status

Shipped on `main`, with unit evidence only:

- Separate staging and production public identity settings, secret names, and
  `scripts/validate-identity-settings.mjs`. Placeholders remain until a human with provider access
  fills them.
- Tenant-owned organizations, stores, staff, invitations, grants, selections, devices, till sessions
  and bootstrap records, with forced row policies in compiled SQL.
- Authenticated store list and store selection actions/queries that re-read live grants.
- Shared-till enrollment after individual sign-in, hashed device secrets, idle lock, explicit
  switching and revocation rules.

Not verified: live ZITADEL, `pnpm test:int` (no Docker in this environment), non-owner RLS on a real
Postgres, StaffPinService hash persistence, and end-to-end HTTP calls against a running service.

Human steps still required: create the two ZITADEL projects, disable self-registration, require MFA,
register callback/logout URLs, store the three identity secrets, replace placeholders, then
bootstrap the first owner.

## Milestone 2 status

Shipped on `main` at [1cdca76](https://github.com/stackra-usr/retail-os/commit/1cdca76), with unit
evidence only:

- Checkout settings for AED, 500 bps inclusive tax, receipt prefix `RCP` and a 50 minor-unit
  variance threshold.
- Tenant-owned products, stock levels, stock movements, shifts, drawer movements, sales, sale lines,
  tenders, receipts, receipt counters, sale audits, sale outbox, payment attempts and returns, with
  forced row policies in compiled SQL.
- Actions and queries to create a product, scan a barcode, open a shift with a float, finalize a
  cash sale, reprint a receipt, refund, record and resolve a payment attempt, close a shift and
  approve a large variance.
- Finalize locks the shift and stock rows, writes sale, lines, tender, stock, drawer, receipt, audit
  and outbox in one unit of work, replays an identical request key and rejects a changed payload.
  Print is evaluated after commit. Reprint keeps the issued number.

Not verified: `pnpm test:int` (no Docker in this environment), last-unit contests on Postgres,
lost-response replay over HTTP, printer hardware, a live payment provider, and rollback mid-sale
against a real database.

## Milestone 3 status

Shipped on `main`, with unit evidence only:

- Global publishers and listings, with submit and review actions and a published-list query.
- Tenant-owned store consent grants and installations. Consent refuses unknown scopes. A new major
  version or added scope writes a new grant.
- Install requires a published listing and current consent. Revocation is terminal, clears the
  credential reference, and the live check denies the next call.
- Device sync recovery classifies apply, replay, gap and stale stock.
- Tenant-owned webhook deliveries record `sale.completed`, retry the same event id, and cancel the
  retry when the installation is no longer active.
- [Operations runbook](services/operations.md) lists the remaining pilot checks.

Not verified: live OAuth, signed webhook dispatch, `pnpm test:int`, desktop printer/scanner/drawer
hardware, and mobile secure storage. Client apps exist and build. They have not been exercised
against a running `pnpm dev` gateway in this environment.

Operations still required before a pilot: launch jurisdiction, fiscal rules, payment provider,
supported devices, offline policy, backup restoration, secret rotation, staged rollback, and
monitoring of identity failures, payment uncertainty, drawer variance, stock conflicts, outbox age
and webhook dead letters.

## Next implementation sequence

### 1. Staff access and tenancy

Read [identity setup and release checks](services/pos/identity.md). The raw controller handles GET
login, callback and session, plus POST logout under `/api/auth/`. It requires a membership for the
session response. A cookie's membership list is a display snapshot. A live grant check must protect
every business operation.

1. Provision separate staging and production provider projects. Obtain the public issuer, client ID
   and approved origins. Set callback and logout URLs, disable self-registration and require MFA for
   privileged staff. Keep secrets in the deployment secret store. Never request credentials in chat.
2. Bootstrap the first owner through an audited process. Persist organizations, stores and
   single-use expiring invitations tied to verified recipients. Add owner, store manager, cashier
   and read-only auditor roles with store-scoped grants.
3. Resolve the actor and tenant from verified context. Bind real tenancy placement and check
   drivers. Use Stackra tenant models and database row policies. Exercise the non-owner database
   role without RLS bypass. Never trust a client-supplied tenant ID or a role in a request.
4. Deliver an authenticated store list and store selection. Test no membership, two tenants, revoked
   access mid-session, wrong store, expired invite, repeated acceptance, disabled staff and provider
   outage. Prevent access when authorization cannot be established.
5. Enroll a shared till only after individual sign-in. Use device secret storage, StaffPinService,
   idle lock and explicit switching. Clear previous staff context. Record both identities for a
   manager override. Prove that a revoked device cannot resume.

### 2. First end-to-end transaction

Open a shift with a float, scan a product, calculate the authoritative price and tax, accept cash,
issue a receipt and close the shift. Start with one store and currency. Prices and tax rates come
from configuration or trusted data. Use integer minor units and specify rounding per jurisdiction.

Commit the sale, line snapshots, tender, stock movements, drawer movement, receipt identity, audit
and outbox atomically. Lock affected rows consistently. Persist the request fingerprint and replay
the original result for an authorized identical retry. Reject changed payloads and duplicate
finalization under different keys. Print after commit. Reprinting preserves the issued number.

Test the last unit contested by two tills, lost response after commit, printer failure, rollback
mid-sale, refund beyond original tender and a discrepancy requiring a second approver. Persist
external payment attempts before contacting providers. Resolve unknown outcomes before another
charge. Track money refunded separately from units restocked. Never store card data.

### 3. Marketplace, clients and operations

Implement listing review, store-level consent, durable app installations and live revocation before
onboarding external developers. Build the web portal, then a desktop proof with actual printer,
scanner, drawer and terminal hardware. Validate mobile secure storage and app switching. Add device
sync only after duplicate, stale stock and disconnected-device tests have passing recovery paths.

Before a pilot decide the launch jurisdiction, fiscal and tax rules, currency, payment provider,
supported devices and offline policy. Rehearse backup restoration, schema migration, secret
rotation, staged deployment and rollback. Monitor identity failures, payment uncertainty,
reconciliation discrepancies, inventory conflicts, outbox age and webhook dead letters. Keep
credentials and customer data out of logs.

## Developer runbook

Use Node 24, pnpm 12.16.1 and Stackra 0.36.1 as pinned in [package.json](package.json) and
[the workspace catalog](pnpm-workspace.yaml). Keep the project's registry mapping and lockfile.
Supply-chain checks can require online package metadata even with a populated package cache.

```sh
pnpm install --frozen-lockfile
pnpm gen
pnpm gen:check
pnpm typecheck
pnpm test
```

Use `pnpm --filter @retail-os/service-pos test` or
`pnpm --filter @retail-os/service-integrations test` for a single member. Use `pnpm dev` for local
development. The dev token is local only. Use `pnpm test:int` with Docker and PostgreSQL for
integration cases and `pnpm verify` for the full workspace gate. Inspect generated changes before
committing.

- Put one Stackra kind per file under the owning module. Service classes extend Service. Use queries
  for reads and actions for authorized writes. Require idempotency on creation. Generated files in
  .stackra are disposable. Commit member manifests and OpenAPI projections after generation.
- Never import another member's internals. Never edit generated runtime code to hide missing
  imports. Add the required dependency from the catalog and regenerate. The integrations generator
  needed scope, scheduler and entitlements in addition to integrations and webhooks.
- Inspect [POS tests](services/pos/src/__tests__/domain.test.ts),
  [identity tests](services/pos/src/modules/identity/raw/__tests__/auth.controller.test.ts) and
  [checkout tests](services/pos/src/modules/checkout/functions/__tests__/quote-cash.function.test.ts).
  Generated routes alone are not proof of correct authorization or working business APIs.

## Evidence and history

At f914d65, Stackra generation checks passed for both members, type checking passed and **33 unit
tests passed** (26 POS, 7 integrations). Source lint was clean in the targeted run. No full
production build, PostgreSQL isolation suite, live provider authentication, Cloudflare deployment,
device tests or real payments were verified in that pass.

At 2f0cf85, `pnpm gen`, `pnpm gen:check`, `pnpm typecheck`, `pnpm test` and `pnpm lint` passed. Unit
tests: **42 passed** (35 POS, 7 integrations). `node scripts/validate-identity-settings.mjs`
accepted the placeholder settings. `pnpm test:int` could not run: Testcontainers reported no working
container runtime. Live ZITADEL was not contacted.

On Milestone 2, `pnpm format`, `pnpm gen`, `pnpm gen:check`, `pnpm typecheck`, `pnpm test` and
`pnpm lint` passed. Unit tests: **49 passed** (42 POS, 7 integrations). `pnpm test:int` was not run:
this environment has no working container runtime. No live till, printer or payment provider was
contacted.

On Milestone 3, `pnpm format`, `pnpm gen`, `pnpm gen:check`, `pnpm typecheck`, `pnpm test` and
`pnpm lint` passed. Unit tests: **55 passed** (45 POS, 10 integrations). `pnpm test:int` was not
run. No live OAuth provider, webhook destination or store hardware was contacted.

After the CI repair, `pnpm format:check`, `pnpm spell`, `pnpm gen:check`, `pnpm typecheck`,
`pnpm test`, `pnpm lint` and `osv-scanner scan source --lockfile=pnpm-lock.yaml` passed. The
lockfile now resolves `vite` 8.3.7, `glob` 15.0.14, `js-yaml` 4.3.3 and `minimatch` 11.0.27.

On this branch, `pnpm format`, `pnpm gen`, `pnpm gen:check`, `pnpm typecheck`, `pnpm test`,
`pnpm lint`, `pnpm spell`, `pnpm validate` and `pnpm build` passed. Unit tests: **63 passed** (49
POS, 10 integrations, 3 dashboard, 1 till). `node scripts/validate-identity-settings.mjs` accepted
the placeholder YAML settings. `pnpm test:int` was not run: this environment has no working
container runtime. No live ZITADEL, payment provider, printer or till hardware was contacted.
`pnpm validate` now also requires the identity settings as YAML, a POS `CHANGELOG.md`, and purpose
sentences of three or more words. After the client apps landed,
`osv-scanner scan source --lockfile=pnpm-lock.yaml` reported 145 advisories from Electron, docs
tooling and Expo transitives. The lockfile now resolves Electron 42.11.16 and the patched overrides
in `pnpm-workspace.yaml`, and the same OSV scan reports no issues.

The owner identified
[Academorix Legacy](https://github.com/academorix/academorix-legacy/tree/c0e828e) as the production
reference. We inventoried 54 services and inspected selected source paths.
[Production lessons](services/production-reference.md) cover payment and receipt recovery, duplicate
requests, cash control, stock and refunds. The reviewed revision was not matched to a live
deployment. The sale-to-stock linkage described by comments remains unverified. Prove it
independently in Retail OS.

| Revision    | Change                                              |
| ----------- | --------------------------------------------------- |
| 8410e1a     | Official Stackra minimal starter                    |
| daef0e5     | Historical local register experiment                |
| d564a4c     | POS service replaces example and temporary register |
| 2d55bcd     | Academorix workflow analysis                        |
| 273d051     | Stackra browser identity boundary                   |
| f914d65     | Two services, 38 modules and marketplace rules      |
| 2f0cf85     | Milestone 1 staff access, tenancy and till rules    |
| 1cdca76     | Milestone 2 cash shift, sale, receipt and refund    |
| 8ee4363     | Milestone 3 marketplace consent, install and revoke |
| 3159f77     | CI repair, delivery retry and operations runbook    |
| this commit | Store operations, client apps and Quality Gate docs |

Update this handover after each milestone with the reviewed commit, tests actually run, remaining
risks and the next observable outcome. Keep plans separate from shipped capabilities.
