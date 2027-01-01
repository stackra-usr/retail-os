# assets

This folder holds Organza brand and language sources, along with the banners used in the READMEs.

## banners/

Light and dark SVG banners for the repository and each app and service, plus the 1280 × 640
`social-preview.png`. They are made from the [Organza brand kit](brand/organza/README.md) and are
covered by its [licence](brand/organza/LICENSE).

## brand/

The current identity is the [Organza brand kit](brand/organza/README.md).

For source files of the product's own brand: marks (`logo.svg`, `logo-mono.svg`, `mark.svg`), brand
kit configuration, design decisions, Arabic review and version history. Keep picked explorations in
`versions/`. Fonts are not stored here; store only licence notes for fonts the product uses.

The Stackra brand images are separate, in `.github/assets/brand/`, and are covered by
[.github/assets/NOTICE](../.github/assets/NOTICE).

## lang/

For permission prompts and store strings, one `<locale>.json` file per locale, keyed by the
permission or store field. Runway writes the prompts into build app configuration and the store
strings into store submissions.

## Existing assets in the apps

The apps carry their own current assets:

- `apps/dashboard/public/favicon.svg`
- `apps/handbook/src/assets/`
- `apps/staff/assets/`
- `apps/till/assets/`

Generated icons, favicons and web manifests should not be committed here.

Back to [Organza](../README.md).
