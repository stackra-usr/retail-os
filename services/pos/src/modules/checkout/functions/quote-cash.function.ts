/**
 * Stackra file contract:
 * Purpose: calculate a cash receipt in integer minor units from trusted catalog rows.
 * Boundary: single currency and tax-inclusive prices. The caller commits stock atomically.
 * Runtime: worker
 * Governing contract: ADR 0294
 */
/** Documents the quoteCash declaration in this file. */
export function quoteCash(
  lines: readonly { sku: string; quantity: number }[],
  tender: number,
  lookup: (sku: string) => { price: number; stock: number } | undefined,
): {
  items: { sku: string; quantity: number; price: number; amount: number }[];
  total: number;
  tender: number;
  change: number;
} {
  if (!Array.isArray(lines) || !lines.length) throw new Error("empty_cart");
  const counts = new Map<string, number>();
  for (const { sku, quantity } of lines) {
    if (typeof sku !== "string" || !sku.trim() || !Number.isSafeInteger(quantity) || quantity < 1)
      throw new Error("invalid_line");
    counts.set(sku, (counts.get(sku) ?? 0) + quantity);
  }
  let total = 0;
  const items = Array.from(counts, ([sku, quantity]) => {
    const row = lookup(sku);
    if (!row) throw new Error("unknown_sku");
    if (!Number.isSafeInteger(row.stock) || quantity > row.stock)
      throw new Error("insufficient_stock");
    const amount = row.price * quantity;
    total += amount;
    if (!Number.isSafeInteger(row.price) || row.price < 0 || !Number.isSafeInteger(total))
      throw new Error("invalid_price");
    return { sku, quantity, price: row.price, amount };
  });
  if (!Number.isSafeInteger(tender) || tender < total) throw new Error("invalid_tender");
  return { items, total, tender, change: tender - total };
}
