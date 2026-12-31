/**
 * Stackra file contract:
 * Purpose: Prove the overview low-stock threshold stays a positive unit count.
 * Boundary: no network.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";

import { lowStockThreshold } from "../low-stock-threshold.function";

describe("low stock threshold", () => {
  it("treats five or fewer units as low stock", () => {
    expect(lowStockThreshold()).toBe(5);
  });
});
