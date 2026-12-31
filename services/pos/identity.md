# Staff access and launch checks

Retail OS uses Stackra Identity 0.36.1. The web entry is a raw controller under /api/auth in the POS
service. Stackra generates the route and dependency wiring. The controller delegates login, callback
and logout to BffService. The session read requires a valid session and at least one membership.
This is a display session only. Membership in the cookie can become stale and does not prove a
current staff grant.

## Why hosted ZITADEL

[Stackra ADR 0206](https://github.com/stackra-inc/stackra/blob/ad1a2b8a/apps/docs/src/docs/adr/0206-zitadel-is-the-identity-provider-and-stackra-identity-is-provider-neutral.mdx)
superseded the Better Auth integration.
[Academorix identity](https://github.com/academorix/academorix-legacy/tree/c0e828e/services/id/identity)
uses Better Auth for sign-in while owning membership and permissions separately. Retain that
separation and use the Stackra provider integration. Staff should have one personal account across
authorized organizations.

## Provisioning files

Public settings live in [`identity/staging.settings.json`](identity/staging.settings.json) and
[`identity/production.settings.json`](identity/production.settings.json). They name secret keys and
never hold secret values. Validate them with:

```sh
node scripts/validate-identity-settings.mjs
node scripts/validate-identity-settings.mjs --require-complete
```

The first command accepts the committed placeholders. The second fails until a human with ZITADEL
access replaces those placeholders. Secret values belong only in the deployment secret store:
`IDENTITY_BFF_CLIENT_SECRET`, `IDENTITY_BFF_COOKIE_KEY` and `IDENTITY_IDP_ADMIN_TOKEN`.

## Human steps that still need provider access

1. Create separate staging and production ZITADEL projects.
2. Disable self-registration and require invitations.
3. Require MFA for privileged staff.
4. Register the confidential web client, exact HTTPS callback, one app origin and post-logout URI.
5. Put the three secret values in the environment secret store.
6. Replace the placeholder issuer, client ID and origins in the settings files.
7. Run `node scripts/validate-identity-settings.mjs --require-complete`.
8. Bootstrap the first owner through `organizations.organization.bootstrap` after that owner can
   sign in.

## Before staging

1. Use separate hosted ZITADEL projects and credentials for staging and production. Disable
   self-registration, require invitations and MFA for administrators. Restrict the client to the
   intended project and tenant organizations. Provision the first owner through an audited
   administrator process.
2. Register a confidential OIDC web client with authorization code and PKCE. Register the exact
   HTTPS callback ending in /api/auth/callback. Set a single exact allowed app origin and a
   registered post-logout URI. Keep API and dashboard on one origin.
3. Configure Stackra Identity issuer and clientId, BFF redirectUri, returnOrigins and postLogoutUri,
   and the ZITADEL IdpAdmin driver and URL. Inject IDENTITY_BFF_CLIENT_SECRET,
   IDENTITY_BFF_COOKIE_KEY and IDENTITY_IDP_ADMIN_TOKEN from the environment's secret store. Use a
   unique high-entropy cookie key per environment. Never commit credentials. Prove that no memory
   identity driver is selected at deployment.
4. Map verified account data to a stable Stackra user ID, verified email and current memberships
   through the provider. Tie grants to issuer and subject. Accept invitations only for the intended
   verified user and tenant, once, before expiry. Never grant access by matching an email domain
   alone.
5. Verify the generated routing and guards on the actual deployment target. The current service
   declares Node. Require a Workers integration test or run this boundary on Node behind a
   same-origin gateway. Review all generated routes, especially operator bootstrap, account deletion
   and public passkey endpoints, before enabling ingress.

## Authorization before checkout

Resolve the authenticated actor, current tenant membership and store grant on the server. Recheck
session revocation, staff suspension, policy and device enrollment at each protected operation. Deny
unavailable checks. Never trust a request-supplied role or the cookie's display permissions. Enforce
the same tenant boundary in PostgreSQL and verify it using the non-owner application role. Log
access changes, denials and approvals without credentials.

| Role          | Initial scope                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------- |
| Owner         | Organization settings, staff invites, store grants and device revocation with fresh MFA       |
| Store manager | Assigned store operations, eligible refund approvals and review of another cashier's variance |
| Cashier       | Assigned device and store, own shift, approved sale and receipt operations                    |
| Auditor       | Read-only authorized reports and audit events                                                 |

Use Stackra StaffPinService only after individual sign-in and device enrollment. Keep PIN material
in device secret storage. Lock on inactivity, cap attempts, clear previous staff context on switch
and obtain a fresh server-authorized actor before resuming. A manager override records both
identities, the approved operation and expiry. Revoking the device must prevent subsequent use. Do
not enable offline staff switching without a revocation policy.

## Required release evidence

- Live invitation, login, logout, cookie expiry and provider revocation. An old cookie after logout
  must fail business authorization.
- Cross-store and cross-tenant refusals, disabled staff, revoked device, expired invitation and
  revoked grants during a shift.
- Cashier cannot approve their own exception. Switching operators cannot expose the prior operator's
  cart, receipts or privileges.
- Test a provider outage, secret rotation, backup restore and rollback in staging. Monitor failed
  logins and access denials without recording sensitive data.
