/**
 * Stackra file contract:
 * Purpose: unit tests for all seven @stackra/peripherals POS ports, bridges, GS1 parsing and receipt/label formatters.
 * Boundary: unit test only; uses memory drivers.
 * Runtime: node
 * Governing contract: ADR 0253; ADR 0339; ADR 0182
 */
import { describe, expect, it } from "vitest";

import { createTillDevice } from "#src/devices/till-device";
import { createTillBridgeDispatcher } from "#src/hardware/till-bridges";
import { tillFormatters } from "#src/hardware/till-formatters";
import { createTillPeripherals } from "#src/hardware/till-peripherals";

describe("till peripherals & bridges", () => {
  it("wires all 7 @stackra/peripherals ports in memory mode and dispatches bridges", async () => {
    const kit = createTillPeripherals({ mode: "memory" });
    const device = createTillDevice();
    const dispatcher = createTillBridgeDispatcher({ kit, device });

    const status = await dispatcher.invoke("peripherals.status");
    expect(status.ok).toBe(true);
    if (status.ok) {
      const ports = status.data as Record<string, { ok: boolean; driver: string }>;
      expect(ports.receiptPrinter?.ok).toBe(true);
      expect(ports.labelPrinter?.ok).toBe(true);
      expect(ports.cashDrawer?.ok).toBe(true);
      expect(ports.barcodeScanner?.ok).toBe(true);
      expect(ports.scale?.ok).toBe(true);
      expect(ports.customerDisplay?.ok).toBe(true);
      expect(ports.cardTerminal).toBeDefined();
      expect(ports.externalCustomerDisplay?.driver).toBe("@stackra/native-customer-display");
    }

    const receipt = await dispatcher.invoke("peripherals.receipt.print", {
      orderId: "ORG-1001",
      lines: ["ORGANZA", "TOTAL SAR 1,450.00"],
    });
    expect(receipt.ok).toBe(true);

    const tag = tillFormatters.buildGarmentHangTagLabel({
      sku: "ORG-ABY-BG-M",
      barcode: "6281001000028",
      name: "Shot-Organza Silk Abaya",
      size: "M",
      color: "Burgundy",
      priceFormatted: "SAR 1,450.00",
    });
    const labelRes = await dispatcher.invoke("peripherals.label.print", tag);
    expect(labelRes.ok).toBe(true);

    const drawerRes = await dispatcher.invoke("peripherals.drawer.open");
    expect(drawerRes.ok).toBe(true);

    const dispRes = await dispatcher.invoke("peripherals.display.show", {
      lines: [{ label: "1x Silk Abaya (M)", amount: "SAR 1,450.00" }],
      total: "SAR 1,667.50",
      message: null,
    });
    expect(dispRes.ok).toBe(true);

    const scanned: string[] = [];
    const unsub = kit.barcodeScanner.onScan((code) => scanned.push(code));
    await dispatcher.invoke("peripherals.scanner.simulate", { code: "6281001000028" });
    unsub();
    expect(scanned).toEqual(["6281001000028"]);
  });

  it("decodes plain EAN-13 and GS1 barcodes and formats bilingual EN/AR receipts without Figentra", () => {
    expect(tillFormatters.decodeTillBarcode("6281001000028")).toEqual({
      raw: "6281001000028",
      kind: "plain",
      skuOrGtin: "6281001000028",
    });

    const gs1 = tillFormatters.decodeTillBarcode("010950600013435210AW27");
    expect(gs1.kind).toBe("gs1");
    expect(gs1.skuOrGtin).toBe("09506000134352");
    expect(gs1.lot).toBe("AW27");

    const enLines = tillFormatters.buildOrganzaReceiptLines({
      orderId: "ORG-1",
      storeName: "Organza Riyadh",
      cashierName: "Layla",
      timestamp: "2027-01-01 05:00:00",
      locale: "en",
      currency: "SAR",
      items: [{ name: "Silk Abaya", variant: "M / Burgundy", qty: 1, lineTotal: "SAR 1,450.00" }],
      subtotal: "SAR 1,450.00",
      vat: "SAR 217.50",
      total: "SAR 1,667.50",
      payments: [{ method: "Cash", amount: "SAR 1,667.50" }],
    });
    expect(enLines.join("\n")).toContain("O R G A N Z A");
    expect(enLines.join("\n").toLowerCase()).not.toContain("figentra");

    const arLines = tillFormatters.buildOrganzaReceiptLines({
      orderId: "ORG-2",
      storeName: "أورجانزا الرياض",
      cashierName: "ليلى",
      timestamp: "2027-01-01 05:00:00",
      locale: "ar",
      currency: "SAR",
      items: [{ name: "عباءة حرير", variant: "M / عنابي", qty: 1, lineTotal: "SAR 1,450.00" }],
      subtotal: "SAR 1,450.00",
      vat: "SAR 217.50",
      total: "SAR 1,667.50",
      payments: [{ method: "نقداً", amount: "SAR 1,667.50" }],
    });
    expect(arLines.join("\n")).toContain("أورجانزا");
  });
});
