/**
 * Stackra file contract:
 * Purpose: Match an active SKU by exact barcode and preserve leading zeroes.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the CatalogService declaration in this file. */
export class CatalogService extends Service {
  /** Documents the CatalogService resolve declaration in this file. */
  resolve(
    barcode: string,
    products: readonly { sku: string; barcode: string; active: boolean }[],
  ): string | undefined {
    const matches = products.filter((p) => p.active && p.barcode === barcode);
    return barcode && matches.length === 1 ? matches[0]?.sku : undefined;
  }
}
