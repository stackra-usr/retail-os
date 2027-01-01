/**
 * Stackra file contract:
 * Purpose: unit tests for the Organza Till React app (PIN screen, SDUI DocumentRenderer, catalog, totals).
 * Boundary: jsdom unit test only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0182
 */
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { App } from "#src/renderer/app";
import { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { tillState } from "#src/renderer/types/till-state";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}

      unobserve() {}

      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof window.matchMedia !== "function") {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
});

describe("Organza Till App (Stackra UI + Panel + SDUI)", () => {
  it("renders the PIN sign-in screen by default with Organza branding and zero Figentra mentions", () => {
    const { container } = render(<App />);
    expect(screen.getByText("Cashier Sign-In")).toBeTruthy();
    expect(container.textContent?.toLowerCase()).not.toContain("figentra");
  });

  it("renders the active register workspace with SDUI campaign banner and fashion catalog", () => {
    render(<App initialCashier={tillCatalog.staffRoster[0]} />);
    expect(screen.getByText("Shot-Organza Silk Abaya")).toBeTruthy();
    expect(screen.getByText("LIVE CAMPAIGN")).toBeTruthy();
    expect(screen.getByText("Current Basket")).toBeTruthy();
  });

  it("computes subtotal, promo discount, 15% VAT and grand total accurately", () => {
    const product = tillCatalog.products[0];
    const variant = product.variants[0];
    const promo = tillCatalog.promoRules[0];
    if (!variant) throw new Error("Expected at least one variant");
    const totals = tillState.computeCartTotals(
      [{ id: "l1", product, variant, quantity: 2, lineDiscountMinor: 0 }],
      promo,
    );
    expect(totals.subtotalMinor).toBe(290_000);
    expect(totals.discountMinor).toBe(43_500);
    expect(totals.vatMinor).toBe(36_975);
    expect(totals.totalMinor).toBe(283_475);
  });
});
