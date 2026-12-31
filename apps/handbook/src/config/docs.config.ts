/**
 * Stackra file contract:
 * Purpose: the site configuration of @retail-os/handbook: name, theme, colours, logo and favicon, the tabs and their
 *          navigation groups, and the Mintlify keys gen does not own (`raw`). Gen renders `.stackra/site/docs.json`
 *          from it; there is no hand-written docs.json.
 * Boundary: data only (field initializers); gen imports the file and reads the fields of the one exported class.
 *           Logo and favicon are paths under `src/assets`; a page is its path under `src/docs` without the extension.
 * Runtime: node
 * Governing contract: ADR 0002 (2026-10-27 amendment); ADR 0295 (decisions 3 and 4).
 */
import { DocsConfig } from "@stackra/gen";

/** The Retail OS Handbook docs site. */
export class HandbookDocsConfig extends DocsConfig {
  /** Documents the HandbookDocsConfig name declaration in this file. */
  override readonly name = "Retail OS Handbook";

  /** Documents the HandbookDocsConfig description declaration in this file. */
  override readonly description = "Retail OS product handbook.";

  /** Documents the HandbookDocsConfig colors declaration in this file. */
  override readonly colors = { primary: "#0B0D0F", light: "#F5F6F3", dark: "#6B6B6B" };

  /** Documents the HandbookDocsConfig logo declaration in this file. */
  override readonly logo = { light: "logo/light.svg", dark: "logo/dark.svg", href: "/" };

  /** Documents the HandbookDocsConfig favicon declaration in this file. */
  override readonly favicon = "favicon.svg";

  /** Documents the HandbookDocsConfig navigation declaration in this file. */
  override readonly navigation = [
    {
      tab: "Guides",
      icon: "book-open",
      groups: [{ group: "Get started", pages: ["index", "quickstart", "pos", "marketplace"] }],
    },
  ];

  /** Documents the HandbookDocsConfig raw declaration in this file. */
  override readonly raw = {
    background: { color: { light: "#F5F6F3", dark: "#0B0D0F" } },
    fonts: { family: "Geist" },
    appearance: { default: "system", strict: false },
    icons: { library: "lucide" },
    styling: { eyebrows: "section", codeblocks: "system" },
    search: { prompt: "Search the Retail OS Handbook docs" },
    seo: { indexing: "navigable", metatags: { "og:site_name": "Retail OS Handbook" } },
    contextual: { options: ["copy", "view", "chatgpt", "claude"] },
    errors: {
      "404": {
        redirect: false,
        title: "Page not found",
        description: "This page moved or never existed. Try search.",
      },
    },
  };
}
