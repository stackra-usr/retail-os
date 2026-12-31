/**
 * Stackra file contract:
 * Purpose: Validate an online stock movement against a locked version of a SKU.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class InventoryService extends Service {
  apply(stock: number, delta: number, version: number, expected: number): number {
    if (!Number.isSafeInteger(version) || version < 0 || version !== expected)
      throw new RangeError("stale_stock");
    const next = stock + delta;
    if (![stock, delta, next].every(Number.isSafeInteger) || stock < 0 || next < 0)
      throw new RangeError("invalid_stock");
    return next;
  }
}
