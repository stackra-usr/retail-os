<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banners/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/banners/hero-light.svg">
    <img src="assets/banners/hero-light.svg" alt="Organza — Know every piece." width="100%">
  </picture>
</p>

# Organza — Know every piece.

**Organza is a point-of-sale and operations platform for fashion retail: boutiques, jewellers,
perfumers and uniform suppliers.** It is built with
[Stackra](https://github.com/stackra-inc/stackra) and is currently in development.

<p>
  <a href="https://github.com/stackra-usr/retail-os/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/stackra-usr/retail-os/ci.yml?branch=main&amp;label=CI" alt="CI status"></a>
  <img src="https://img.shields.io/badge/Node.js-24-17130F?style=flat" alt="Node.js 24">
  <img src="https://img.shields.io/badge/TypeScript-pnpm%20%2B%20Turborepo-17130F?style=flat" alt="TypeScript, pnpm and Turborepo">
  <img src="https://img.shields.io/badge/Cloudflare-Workers-6B1E33?style=flat" alt="Cloudflare Workers">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code%20licence-MIT-6B1E33?style=flat" alt="Code licence: MIT"></a>
</p>

## Live

| Service     | Address                                                    | Status                                                                                                                                |
| ----------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard   | [app.figentra.store](https://app.figentra.store)           | Online; hosted sign-in is not connected yet                                                                                           |
| Handbook    | [docs.figentra.store](https://docs.figentra.store)         | Online                                                                                                                                |
| Sign-in     | [auth.figentra.store](https://auth.figentra.store)         | ZITADEL is online; connecting it to Organza is pending                                                                                |
| API gateway | [Gateway health check](https://api.figentra.store/healthz) | Online: [POS health](https://api.figentra.store/pos/healthz) · [integrations health](https://api.figentra.store/integrations/healthz) |

## What's inside

| App or service                                          | Package                           | What it does                                                                    | Banner                                                                                        |
| ------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [Dashboard](apps/dashboard/README.md)                   | `@retail-os/dashboard`            | Vite and React merchant dashboard                                               | [Light](assets/banners/dashboard-light.svg) · [Dark](assets/banners/dashboard-dark.svg)       |
| [Till](apps/till/README.md)                             | `@retail-os/till`                 | Electron cashier till                                                           | [Light](assets/banners/till-light.svg) · [Dark](assets/banners/till-dark.svg)                 |
| [Staff](apps/staff/README.md)                           | `@retail-os/staff`                | Expo staff app for iOS and Android                                              | [Light](assets/banners/staff-light.svg) · [Dark](assets/banners/staff-dark.svg)               |
| [Handbook](apps/handbook/README.md)                     | `@retail-os/handbook`             | Fumadocs product handbook                                                       | [Light](assets/banners/handbook-light.svg) · [Dark](assets/banners/handbook-dark.svg)         |
| [POS service](services/pos/README.md)                   | `@retail-os/service-pos`          | Staff access, stores, catalog, inventory, cash checkout, receipts and reporting | [Light](assets/banners/pos-light.svg) · [Dark](assets/banners/pos-dark.svg)                   |
| [Integrations service](services/integrations/README.md) | `@retail-os/service-integrations` | App marketplace, merchant consent, connections and webhook deliveries           | [Light](assets/banners/integrations-light.svg) · [Dark](assets/banners/integrations-dark.svg) |

The product is being renamed to Organza. The repository is still `stackra-usr/retail-os`, and the
packages still use `@retail-os/*`; the packages will soon become `@organza/*`. Use the names above
until then.

Other files:

- [runway.yaml](runway.yaml): environments, development ports and deployment settings.
- [pnpm-workspace.yaml](pnpm-workspace.yaml): workspace members and pinned dependency versions.
- [mise.toml](mise.toml): toolchain versions.
- [AGENTS.md](AGENTS.md): rules for coding agents.
- [HANDOVER.md](HANDOVER.md): current status and priorities.
- [assets/README.md](assets/README.md): conventions for brand and language sources.
- [.github/workflows/ci.yml](.github/workflows/ci.yml): the Quality Gate for pull requests and
  pushes to `main`.

## Features

Organza has the core of a retail system. The fashion-specific work is on the roadmap.

| Area                     | Available in the current code                                                           | Roadmap                                                             |
| ------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Catalog                  | Products, barcode lookup, pricing and promotions                                        | Size and colour variants; collections                               |
| Stock                    | Receiving, stock movements, transfers between stores and stocktakes                     | —                                                                   |
| Sales and cash           | Cash checkout, receipts, refunds, shifts and drawer movements                           | Arabic and English receipts                                         |
| Tax                      | Prices and tax from catalog data and checkout settings                                  | Egypt VAT                                                           |
| Stores and staff         | Multiple stores, staff invitations, roles, device enrollment and staff PINs on the till | Hosted ZITADEL sign-in                                              |
| Customers and purchasing | Customer records, loyalty, suppliers, purchase orders and sales reports                 | P2P supply network between merchants and suppliers                  |
| Integrations             | App marketplace, merchant consent, installations and webhook delivery records           | Live OAuth token exchange, vendor calls and signed webhook dispatch |

## Architecture

The repository is a TypeScript workspace managed with pnpm and Turborepo on Node 24. `stackra gen`
generates the wiring, endpoints and clients from the declarations in each member. The services use
the Encore runtime locally and in builds, and
[Stackra Runway](https://github.com/stackra-inc/stackra/tree/main/apps/docs/src/docs/runway)
configures their deployment to Cloudflare Workers.

```mermaid
flowchart LR
  subgraph Apps
    Dashboard["Dashboard (web)"]
    Till["Till (desktop)"]
    Staff["Staff (mobile)"]
  end
  Gateway["API gateway Worker<br/>api.figentra.store"]
  POS["POS Worker"]
  Integrations["Integrations Worker"]
  H1["Hyperdrive"]
  H2["Hyperdrive"]
  DB1[("Neon PostgreSQL<br/>POS")]
  DB2[("Neon PostgreSQL<br/>integrations")]
  ZITADEL["ZITADEL<br/>auth.figentra.store"]

  Dashboard --> Gateway
  Till --> Gateway
  Staff --> Gateway
  Gateway -->|/pos| POS
  Gateway -->|/integrations| Integrations
  POS --> H1 --> DB1
  Integrations --> H2 --> DB2
  POS -. "events" .-> Integrations
  ZITADEL -. "authentication, pending" .-> POS
  Dashboard -. "sign-in, pending" .-> ZITADEL
```

This diagram shows the hosted architecture. The dashboard, till and staff app call
`http://localhost:4000` by default; the production dashboard is built against
`https://api.figentra.store/pos`. Local development uses PostgreSQL in Docker, and the hosted
services are moving to Neon through Hyperdrive.

Both services use PostgreSQL. POS owns the cash transaction; integrations owns external connections.
The services communicate through generated clients and committed events. See
[services/README.md](services/README.md).

Stackra ships one backend to many surfaces: behaviour lives in services, and `stackra gen` derives
the endpoints, wiring and typed clients.

## Quickstart

Organza runs on macOS, Linux and Windows through WSL 2. Native Windows is not supported. You need
[mise](https://mise.jdx.dev), with the Node and pnpm versions pinned in `mise.toml`, and Docker.
`pnpm dev` runs PostgreSQL in a container, and integration tests use PostgreSQL in Docker.

In a fresh clone:

```bash
git clone https://github.com/stackra-usr/retail-os.git
cd retail-os
mise trust && mise install
pnpm install --frozen-lockfile
pnpm gen
pnpm run doctor
pnpm dev
```

`pnpm install` also installs the git hooks and generates `.mcp.json` from [.mcp.yaml](.mcp.yaml).

The API is available at <http://localhost:4000>. In a second terminal, get a local development
token:

```bash
pnpm exec stackra dev token
```

Start the clients from the repository root, each in its own terminal:

```bash
pnpm --filter @retail-os/dashboard dev   # http://localhost:3710
pnpm --filter @retail-os/till dev        # Electron window
pnpm --filter @retail-os/staff dev       # Expo Metro
pnpm --filter @retail-os/handbook dev    # http://localhost:3334
```

### Verify changes

```bash
pnpm gen:check
pnpm typecheck
pnpm test
pnpm build
```

## Commands

Run these commands from the repository root. `package.json` contains the underlying scripts.

### Run and build

| Command      | What it does                               |
| ------------ | ------------------------------------------ |
| `pnpm dev`   | Starts the local API after a machine check |
| `pnpm build` | Builds every member through Turborepo      |

### Generate

| Command                                     | What it does                                                  |
| ------------------------------------------- | ------------------------------------------------------------- |
| `pnpm gen`                                  | Regenerates manifests, wiring and clients                     |
| `pnpm gen:check`                            | Checks that generated files are current, without writing them |
| `pnpm new <kind> <name> --scope @retail-os` | Adds a workspace member with this scope                       |
| `pnpm structure`                            | Shows where each kind of file belongs                         |

A new service is named `@<scope>/service-<name>`. Without `--scope`, `stackra new` derives the name
from the product key in `runway.yaml`.

### Quality

| Command             | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `pnpm verify`       | Runs the quality gate, including tests                                      |
| `pnpm validate`     | Checks configuration, structure, documentation and catalogues               |
| `pnpm typecheck`    | Type-checks the members                                                     |
| `pnpm lint`         | Lints the members with oxlint                                               |
| `pnpm lint:root`    | Lints `.github/scripts`, `.agents` and `.opencode`                          |
| `pnpm format`       | Formats files with oxfmt                                                    |
| `pnpm format:check` | Checks formatting without changing files                                    |
| `pnpm spell`        | Spell-checks code and documentation; add real words to `cspell.config.yaml` |
| `pnpm secrets:scan` | Scans git history for secrets with gitleaks                                 |

### Tests

| Command              | What it does                                                  |
| -------------------- | ------------------------------------------------------------- |
| `pnpm test`          | Runs unit tests for POS, integrations, dashboard and till     |
| `pnpm test:int`      | Runs integration tests against PostgreSQL in Docker           |
| `pnpm test:coverage` | Runs coverage tests; only integrations defines this script    |
| `pnpm test:e2e`      | Runs end-to-end tasks; no member currently defines `test:e2e` |

### Database

| Command           | What it does                                        |
| ----------------- | --------------------------------------------------- |
| `pnpm db:diff`    | Compares models with the schema built by migrations |
| `pnpm db:migrate` | Applies pending migrations                          |
| `pnpm db:seed`    | Runs database seeders                               |

### Maintenance

| Command           | What it does                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `prepare`         | Runs automatically during installation: git hooks and `.mcp.json` |
| `pnpm run doctor` | Checks the machine (`pnpm doctor` is a built-in pnpm command)     |
| `pnpm clean`      | Removes build output and caches; run `pnpm gen` afterwards        |

CI also scans dependencies with OSV-Scanner. If an advisory cannot be fixed by updating a dependency
or an override in `pnpm-workspace.yaml`, add a temporary exception to `osv-scanner.toml` beside the
lockfile:

```toml
[[IgnoredVulns]]
id = "<advisory id>"
ignoreUntil = <YYYY-MM-DD>
reason = "<the package that pulls it in, and why the fix waits>"
```

## Deploy with Runway

[runway.yaml](runway.yaml) sets `hosting: cloudflare` and defines development, preview and
production environments; staging is commented out. The `cloudflare-workers` target declares the POS
and integrations Workers, their Hyperdrive connections, R2 file storage and secret names. Production
sends services to Cloudflare Workers and deploys by promotion with a GitHub environment approval.

From the repository root, with credentials for the target environment:

```bash
pnpm exec stackra runway validate
pnpm exec stackra runway plan production --json
pnpm exec stackra deploy --env production --dry-run
```

To generate the Workers build without deploying it:

```bash
pnpm gen
pnpm exec stackra runway workers:export --env production
```

Once the plan is correct, deploy the commit:

```bash
pnpm exec stackra deploy --env production
```

The edge gateway publishes POS under `/pos` and integrations under `/integrations`; the service
Workers have no public host of their own. See the
[Runway API gateway guide](https://github.com/stackra-inc/stackra/blob/main/apps/docs/src/docs/runway/api-gateway.mdx).

- The dashboard builds static files to `apps/dashboard/dist/` and is served by the
  `retail-os-dashboard` Worker. See its [deployment notes](apps/dashboard/README.md#deployment).
- The handbook builds static files to `apps/handbook/.stackra/site/build/client/` and is served by
  the `retail-os-handbook` Worker. See its [deployment notes](apps/handbook/README.md#deployment).
- The till is installed as a desktop application and the staff app as a mobile application.

Hosted ZITADEL sign-in is not configured for Organza: the settings in `services/pos/identity/`
contain placeholders. Complete the [staff access and launch checks](services/pos/identity.md) and
review the [operations runbook](services/operations.md) before exposing the services.

## Brand

Organza's identity is in [assets/brand/organza](assets/brand/organza/README.md): logos in English
and Arabic, app icons, colour and type tokens, icons and the brand story. Use burgundy `#6B1E33` on
ivory `#F7F2EA` or ink `#0B0D0F`, with the display typefaces named in its
[type tokens](assets/brand/organza/tokens/type.json).

- [Brand story](assets/brand/organza/story/brand-story.en.md) ·
  [Arabic brand story](assets/brand/organza/story/brand-story.ar.md)
- [Voice and writing](assets/brand/organza/story/voice.en.md)
- [Social preview image](assets/banners/social-preview.png)

## Contributing

Read [AGENTS.md](AGENTS.md) and the README and `AGENTS.md` of the app or service you change. Branch
from `main` with one change per branch, use Conventional Commits
([`.commitlintrc.yaml`](.commitlintrc.yaml)), and open a pull request. When you change a
declaration, run `pnpm gen` and commit the member's `stackra.manifest.json` and `openapi.json`. Add
tests beside the code in `__tests__/`. Before opening the pull request, run:

```bash
pnpm verify
```

## License

The code is released under the [MIT License](LICENSE). [NOTICE](NOTICE) lists exceptions for the
Stackra brand assets, trademarks and fonts. The Organza brand assets and the banners made from them
are proprietary; see [assets/brand/organza/LICENSE](assets/brand/organza/LICENSE).
