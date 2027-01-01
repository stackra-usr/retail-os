<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/banners/staff-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="../../assets/banners/staff-light.svg">
    <img src="../../assets/banners/staff-light.svg" alt="Organza Staff" width="100%">
  </picture>
</p>

# Organza Staff

Organza staff app for iOS and Android. Package: `@retail-os/staff` (will become `@organza/staff`).

An Expo SDK 57 application for iOS and Android. It uses code-based React Navigation, HeroUI Native
and Uniwind. `src/main.ts` registers the app in `src/app.tsx`.

## Screens

The tab navigator has tabs for Home, Stock, Sales, Scan, Customers and Settings. Home also opens an
item detail screen, and Stock opens the receive-stock screen.

The app calls `http://localhost:4000`, set in `src/functions/api-origin.function.ts`. The session
token is entered in Settings and kept only in memory until hosted identity is available.

## Development

From the repository root, start the API with `pnpm dev`, then use:

| Command                                    | Result                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------- |
| `pnpm --filter @retail-os/staff dev`       | Starts Metro                                                            |
| `pnpm --filter @retail-os/staff ios`       | Builds and runs the iOS development client; requires Xcode              |
| `pnpm --filter @retail-os/staff android`   | Builds and runs the Android development client; requires Android Studio |
| `pnpm --filter @retail-os/staff build`     | Exports iOS and Android bundles to `apps/staff/dist/`                   |
| `pnpm --filter @retail-os/staff typecheck` | TypeScript check                                                        |
| `pnpm --filter @retail-os/staff lint`      | oxlint                                                                  |

In `apps/staff`, `pnpm run doctor` runs `expo install --check`. The Expo configuration is in
`app.json`, and EAS build profiles are in `eas.json`. The configured build exports only iOS and
Android, so it does not produce a website for Cloudflare.

## Adding a screen

1. Create `src/routes/<name>/<name>.route.ts` and `<name>.tsx`.
2. Add the screen to the relevant `*-param-list.ts` file in `src/navigation/`.
3. Register it in `src/navigation/tab-navigator.tsx` or `src/navigation/root-navigator.tsx`.
4. If it opens from a URL, add its path to `src/navigation/linking.ts`.
5. Run `pnpm gen` from the repository root.

---

[Back to Organza](../../README.md) · [Coding rules](AGENTS.md) ·
[Brand kit](../../assets/brand/organza/README.md)
