/**
 * Stackra file contract:
 * Purpose: test receipt pricing and refusal conditions.
 * Boundary: checkout arithmetic only.
 * Runtime: node (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { quoteCash } from "#modules/checkout/functions/quote-cash.function";

describe("cash quote", () => {
  const tea = { sku: "tea", quantity: 1 };
  const lookup = (sku: string) => (sku === "tea" ? { price: 375, stock: 2 } : undefined);
  it("combines scans and uses catalog prices", () => {
    const forged = { ...tea, price: 0 };
    expect(quoteCash([tea, forged], 1000, lookup)).toEqual({
      items: [{ sku: "tea", quantity: 2, price: 375, amount: 750 }],
      total: 750,
      tender: 1000,
      change: 250,
    });
  });
  it("allows exact tender", () => expect(quoteCash([tea], 375, lookup).change).toBe(0));
  it("rejects empty carts", () => expect(() => quoteCash([], 0, lookup)).toThrow("empty_cart"));
  it("checks stock across scans", () =>
    expect(() => quoteCash([tea, tea, tea], 2000, lookup)).toThrow("insufficient_stock"));
  it("rejects underpayment", () =>
    expect(() => quoteCash([tea], 374, lookup)).toThrow("invalid_tender"));
  it("rejects missing products", () =>
    expect(() => quoteCash([{ ...tea, sku: "x" }], 500, lookup)).toThrow("unknown_sku"));
  it("rejects fractional units", () =>
    expect(() => quoteCash([{ ...tea, quantity: 0.5 }], 500, lookup)).toThrow("invalid_line"));
});
