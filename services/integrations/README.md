# App marketplace and connections

The integrations service owns how external software connects to Retail OS. It consumes committed
events and calls authorized POS APIs. A provider outage must never prevent a cash transaction from
committing.

Publishers, reviewed listings, store consent, installations, live checks, revocation and webhook
delivery retries are persisted. Credential references can be bound to an active installation.
Installations can be listed. Live OAuth token exchange and vendor calls remain unbound. The merchant
dashboard lists published apps and installations.

## Merchant experience

1. Browse reviewed connectors, partner apps and sandboxed extensions by publisher and purpose. A
   suspended publisher or unpublished version disappears from discovery.
2. Select an organization and authorized stores. Show the exact requested permissions, data shared,
   webhook topics and publisher support contact. Require an authorized administrator to approve. No
   blanket grants.
3. Connect an external account using its provider flow, or authorize a partner app to use Retail OS.
   Show pending until the relevant provider confirms. Store credential references, never token
   values in listing or installation records.
4. Show last successful sync, pending deliveries, reconnect and revoke controls. Reconfirm new
   permissions and major releases. Narrow a removed permission immediately.
5. On revocation disable new calls and deliveries, invalidate tokens and subscriptions, revoke
   vendor access, remove vault references according to retention policy, and audit the result.
   Recheck before every retry.

## Boundaries

| Module        | Rule in this scaffold                                     | Required before live access                                                              |
| ------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| publishers    | Verify ownership and publisher status                     | Publisher enrollment and audited review                                                  |
| marketplace   | Filter by shelf and publication state                     | Persist versioned listings, legal terms and review history                               |
| consent       | Reject unknown permissions and require renewed consent    | Store immutable grants per merchant, version and store scope                             |
| installations | Match token, installation, tenant, scope and IAM decision | Resolve live grants and revocation status on every operation                             |
| oauth         | Match registered HTTPS redirects exactly                  | Use the identity provider for authorization code, PKCE, token validation and rotation    |
| connections   | Isolate Stackra credential references                     | Bind the hosted ConnectionStore, vault and approved provider drivers                     |
| subscriptions | Check permitted topics against the current grant          | Route only committed events for the subscribed tenant and stores                         |
| deliveries    | Classify responses and cap retries                        | Use Stackra Webhooks, queues, event deduplication, backoff and dead letters              |
| extensions    | Check slot and sandbox requirements                       | Isolate partner UI outside the shell with restricted messaging and no direct data access |

## First partner scenario

A bookkeeping app requests sales.read for one store and subscribes to sale.completed. A cashier
cannot install it. An owner approves it. A completed sale writes one outbox event in POS. The
integrations worker verifies the active installation, tenant and store, signs a minimal event with
the shared webhook library, and sends it to the verified destination. A timeout retries the same
event ID. Revoking the app before the retry cancels delivery. A later request for refunds.read
requires new consent.

Use
[Stackra ADR 0443](https://github.com/stackra-inc/stackra/blob/ad1a2b8a/apps/docs/src/docs/adr/0443-integration-architecture-connectors-apps-and-extensions-in-one-marketplace-and-vendor-drivers-in-os-integrations.mdx).
Vendor drivers stay in this service. Partner applications run externally. Never execute uploaded
partner code in either service.

## Development

From the workspace root run `pnpm install`, `pnpm gen`, then
`pnpm --filter @retail-os/service-integrations test`. The policy tests use synthetic facts and make
no outgoing vendor calls.
