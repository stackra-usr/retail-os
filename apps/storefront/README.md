# Public storefront rollout

The [landing site](../landing/public/index.html) is a static Workers Assets app. The storefront
Worker renders up to 100 published products per shop. Neither app has a production route in
source. Run `node apps/storefront/worker.test.mjs` on Node 24 for local SQL and routing tests.

## Before rollout

1. Fix the missing SchedulerService binding on POS and integrations. Check scheduled events in
   Workers Logs for both services across multiple minutes. HTTP health checks alone missed this.
2. Create a staging D1 database, apply schema.sql once and bind it as STOREFRONTS. Use a separate
   trusted publisher to project only public POS catalog data. No browser writes. A missing binding
   returns 503. Test two merchants with overlapping SKUs. Never use a shared default merchant.
3. Add a dashboard domain screen and tenant-authorized backend. Validate slugs against route()
   and all existing DNS labels. Normalize hostnames to lowercase ASCII IDNA, require a public
   registrable domain, reject wildcards, and reserve each hostname globally before onboarding.
   Show the default URL, DNS instructions, verification state, renewal and disconnect controls.
4. Configure Cloudflare for SaaS fallback origin and test with a controlled hostname. Create a
   custom hostname per approved claim. Only the server can publish a domains row after merchant
   ownership challenge, matching provider ID, active hostname and active SSL. Refresh valid_until
   (Unix seconds) on verified provider checks. Delete the mapping before disconnect or reassignment.
   Reverify every transfer. Keep the default shop URL active when a custom domain expires.
5. Stage wildcard routing for single labels under figentra.store. Explicitly exclude the apex,
   www, app, docs, auth, api and every existing non-store DNS label from wildcard interception.
   Check certificate coverage and test the fallback with the original hostname preserved.
6. Inventory and back up the existing apex A records and www CNAME before cutover. Verify staging
   first, then attach the landing app to the apex and redirect www. Roll back by detaching new
   routes and restoring previous DNS records. Keep both backend services behind the gateway.

Cart, payments, orders, real catalog publication and self-service domain management remain pending.
