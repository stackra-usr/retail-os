/**
 * Stackra file contract:
 * Purpose: the site configuration of @retail-os/handbook: name, colours, logo and favicon, and the tabs and
 *          navigation groups. Gen renders the Fumadocs site from it into `.stackra/site/`.
 * Boundary: data only (field initializers); gen imports the file and reads the fields of the one exported class.
 *           Logo and favicon are paths under `src/assets`; a page is its path under `src/docs` without the extension.
 * Runtime: node
 * Governing contract: ADR 0514; ADR 0295 (decisions 3 and 4).
 */
import { DocsConfig } from "@stackra/gen";

/** The Retail OS Handbook docs site. */
export class HandbookDocsConfig extends DocsConfig {
  /** Documents the HandbookDocsConfig name declaration in this file. */
  override readonly name = "Retail OS Handbook";

  /** Documents the HandbookDocsConfig description declaration in this file. */
  override readonly description = "Retail OS product handbook.";

  /** Documents the HandbookDocsConfig colors declaration in this file. */
  override readonly colors = { primary: "#17130F", light: "#F7F2EA", dark: "#6B1E33" };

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
}
