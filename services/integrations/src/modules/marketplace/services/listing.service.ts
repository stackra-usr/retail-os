/**
 * Stackra file contract:
 * Purpose: Select reviewed marketplace releases for a given shelf.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ListingService declaration in this file. */
export class ListingService extends Service {
  /** Documents the ListingService visible declaration in this file. */
  visible<
    T extends {
      shelf: "connector" | "app" | "extension";
      status: "draft" | "review" | "published" | "suspended";
      publisherActive: boolean;
    },
  >(items: readonly T[], shelf: T["shelf"]): T[] {
    return items.filter(
      (item) =>
        item.status === "published" && item.publisherActive === true && item.shelf === shelf,
    );
  }
}
