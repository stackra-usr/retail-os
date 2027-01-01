# Retail OS

Retail OS is a retail point-of-sale prototype built with
[Stackra](https://docs.stackra.figentra.com). Two Node services handle store operations and the app
marketplace, and four clients use those services or document them.

See [HANDOVER.md](HANDOVER.md) for the current status and priorities.

## Architecture

The repository is a pnpm and Turborepo workspace written in TypeScript. `stackra gen` generates the
wiring, endpoints and clients from the declarations in each member.

| Path                                                     | Package                           | What it does                                                                    |
| -------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------- |
| [services/pos](services/pos/README.md)                   | `@retail-os/service-pos`          | Staff access, stores, catalog, inventory, cash checkout, receipts and reporting |
| [services/integrations](services/integrations/README.md) | `@retail-os/service-integrations` | App marketplace, merchant consent, connections and webhook deliveries           |
| [apps/dashboard](apps/dashboard/README.md)               | `@retail-os/dashboard`            | Vite and React merchant dashboard                                               |
| [apps/till](apps/till/README.md)                         | `@retail-os/till`                 | Electron cashier till                                                           |
| [apps/staff](apps/staff/README.md)                       | `@retail-os/staff`                | Expo staff app for iOS and Android                                              |
| [apps/handbook](apps/handbook/README.md)                 | `@retail-os/handbook`             | Fumadocs product handbook                                                       |

Both services use PostgreSQL. POS owns the cash transaction; integrations owns external connections.
The services communicate through generated clients and committed events. See
[services/README.md](services/README.md).

Other files:

- [runway.yaml](runway.yaml): environments, development ports and deployment settings.
- [pnpm-workspace.yaml](pnpm-workspace.yaml): workspace members and pinned dependency versions.
- [mise.toml](mise.toml): toolchain versions.
- [AGENTS.md](AGENTS.md): rules for coding agents.
- [assets/README.md](assets/README.md): conventions for brand and language sources.
- [.github/workflows/ci.yml](.github/workflows/ci.yml): the Quality Gate for pull requests and
  pushes to `main`.

## Getting started

Supported on macOS, Linux and Windows through WSL 2. Native Windows is not supported. You need
[mise](https://mise.jdx.dev), with the Node and pnpm versions pinned in `mise.toml`, and Docker.
`pnpm dev` runs PostgreSQL in a container, and integration tests use PostgreSQL in Docker.

In a fresh clone:

```bash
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

## Verify changes

```bash
pnpm gen:check
pnpm typecheck
pnpm test
pnpm build
```

## Commands

Run these from the repository root. `package.json` contains the underlying scripts.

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

## Deployment status

`runway.yaml` defines development and preview environments; staging and production are commented
out. No hosting provider is active, and there is no Wrangler configuration or deployment workflow.

- The dashboard builds static files to `apps/dashboard/dist/`.
- The handbook prerenders static files to `apps/handbook/.stackra/site/build/client/`.
- Both services declare the Node runtime. Stackra also provides `stackra runway workers:export` for
  generating a Cloudflare Workers build.
- The till is a desktop application and the staff app is a mobile application.

The dashboard, till and staff app currently call `http://localhost:4000`. Hosted ZITADEL sign-in is
not configured: the settings in `services/pos/identity/` contain placeholders. Complete the
[staff access and launch checks](services/pos/identity.md) and review the
[operations runbook](services/operations.md) before exposing the services.

## Built with Stackra

Stackra is a TypeScript framework for shipping one backend to many surfaces: behaviour lives in
services, and `stackra gen` derives the endpoints, wiring and typed clients. See the
[Stackra docs](https://docs.stackra.figentra.com).

## Licence

See [LICENSE](LICENSE) (MIT) and [NOTICE](NOTICE), which lists exceptions for the Stackra brand
assets.
