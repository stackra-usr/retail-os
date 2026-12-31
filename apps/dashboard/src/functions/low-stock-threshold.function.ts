/**
 * Stackra file contract:
 * Purpose: the on-hand quantity at or below which overview treats a SKU as low stock.
 * Boundary: display threshold only. Inventory rules stay on the POS service.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Units at or below this count are listed as low stock on the overview. */
export function lowStockThreshold(): number {
  return 5;
}
