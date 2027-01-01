/**
 * Stackra file contract:
 * Purpose: Verify bilingual receipt rendering (@stackra/documents) and Egypt ETA FiscalDocument construction (@stackra/fiscal).
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294, ADR 0364
 */
import { describe, expect, it } from "@stackra/testing";
import { FiscalDocumentKind } from "@stackra/fiscal/contracts";
import { FiscalReceiptService } from "#modules/receipts/services/fiscal-receipt.service";
import { ReceiptService } from "#modules/receipts/services/receipt.service";

describe("POS bilingual receipts and Egypt ETA fiscal documents via @stackra/documents + @stackra/fiscal", () => {
  it("shapes Arabic text, encodes ETA QR matrix, and renders bilingual receipt lines", () => {
    const receipts = new ReceiptService();
    const rendered = receipts.renderBilingual({
      receiptNumber: "RCP-000042",
      storeNameAr: "متجر القاهرة",
      storeNameEn: "Cairo Flagship",
      totalFormatted: "114.00 EGP",
      vatFormatted: "14.00 EGP",
      qrPayload: "https://invoicing.eta.gov.eg/receipts/search/abc123/share/2027-01-01",
    });

    expect(rendered.lines).toHaveLength(5);
    expect(rendered.lines[0]).toBe("Cairo Flagship");
    expect((rendered.lines[1] ?? "").length).toBeGreaterThan(0);
    expect(rendered.qrSize).toBeGreaterThan(20);
  });

  it("builds a balanced Egypt ETA simplified FiscalDocument with 14% VAT in EGP", () => {
    const fiscal = new FiscalReceiptService();
    const doc = fiscal.buildEtaReceipt({
      id: "00000000-0000-4000-8000-000000000001",
      number: "RCP-000042",
      issuedAt: new Date("2027-01-01T00:00:00.000Z"),
      currency: "EGP",
      vatRateBps: 1400,
      sellerName: "Cairo Flagship LLC",
      sellerTaxId: "123456789",
      lines: [
        {
          id: "1",
          description: "Linen Shirt / قميص كتان",
          quantity: 1,
          grossMinor: 11_400,
          taxMinor: 1400,
          sku: "EG-SHIRT-M-WHT",
        },
      ],
    });

    expect(doc.kind).toBe(FiscalDocumentKind.Simplified);
    expect(doc.currency).toBe("EGP");
    expect(doc.net.toDecimal()).toBe("100.00");
    expect(doc.tax.toDecimal()).toBe("14.00");
    expect(doc.gross.toDecimal()).toBe("114.00");
    expect(doc.lines[0]?.taxCategory).toBe("S");
    expect(doc.lines[0]?.taxRate).toBe("14");
  });
});
