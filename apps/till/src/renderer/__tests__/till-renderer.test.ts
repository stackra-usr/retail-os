/**
 * Stackra file contract:
 * Purpose: Prove the till renderer keeps CSP, every cashier form, and the live POS paths.
 * Boundary: reads the sandboxed renderer files. Does not start Electron or call the POS API.
 * Runtime: node (vitest)
 * Governing contract: ADR 0251; ADR 0294
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const renderer = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(renderer, "index.html"), "utf8");
const script = readFileSync(join(renderer, "till.js"), "utf8");

describe("till renderer page", () => {
  it("keeps the sandboxed CSP and local POS origin", () => {
    expect(html).toContain(
      "default-src 'self'; connect-src 'self' http://localhost:4000; style-src 'self' 'unsafe-inline'",
    );
    expect(html).toContain('src="./till.js"');
    expect(html).not.toContain("nodeIntegration");
  });

  it("keeps every cashier form and field from the stacked till", () => {
    for (const id of [
      "token-form",
      "enroll-form",
      "pin-form",
      "switch-form",
      "lock-form",
      "shift-form",
      "scan-form",
      "pay-form",
      "cash-form",
      "close-form",
      "reprint-form",
      "refund-form",
      "dev-token",
      "store-id",
      "device-name",
      "device-id",
      "device-secret",
      "pin",
      "staff-user-id",
      "switch-pin",
      "float",
      "barcode",
      "shift-id",
      "promotion-code",
      "customer-id",
      "tender",
      "cash-kind",
      "cash-amount",
      "counted",
      "close-reason",
      "reprint-sale-id",
      "refund-sale-id",
      "refund-sku",
      "refund-units",
      "refund-amount",
      "basket",
    ]) {
      expect(html).toContain(`id="${id}"`);
    }
  });

  it("exposes the cashier panels", () => {
    for (const panel of ["setup", "shift", "sale", "drawer", "receipts", "refunds"]) {
      expect(html).toContain(`id="panel-${panel}"`);
      expect(html).toContain(`data-panel="${panel}"`);
    }
  });
});

describe("till renderer POS calls", () => {
  it("keeps every live POS path the stacked till already used", () => {
    for (const path of [
      "/app/devices/enroll",
      "/enroll-pin",
      "/switch",
      "/lock",
      "/app/shifts/open",
      "/app/products/scan",
      "/app/sales/finalize",
      "/cash",
      "/close",
      "/app/receipts/reprint",
      "/app/sale-returns/refund",
    ]) {
      expect(script).toContain(path);
    }
    expect(script).toContain("printerOk: true");
    expect(script).toContain("http://localhost:4000");
  });
});
