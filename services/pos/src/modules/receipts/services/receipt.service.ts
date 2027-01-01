/**
 * Stackra file contract:
 * Purpose: Issue stable receipt numbers and render bilingual Arabic/English receipt lines and QR matrices via @stackra/documents.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import { encodeQr, shapeArabic, toVisualOrder } from "@stackra/documents";
import type { BilingualReceiptInput } from "#modules/receipts/types/bilingual-receipt-input.type";

/** Receipt numbering and bilingual Arabic/English formatting backed by @stackra/documents. */
export class ReceiptService extends Service {
  /** Keep the issued receipt number stable across prefix changes. */
  number(prefix: string, sequence: number, issued?: string): string {
    if (issued) return issued;
    if (!prefix.trim() || !Number.isSafeInteger(sequence) || sequence < 1) {
      throw new RangeError("invalid_receipt");
    }
    return prefix + "-" + String(sequence).padStart(6, "0");
  }

  /** Shape Arabic glyphs for thermal printers that do not shape Arabic natively. */
  shapeArabicLine(text: string): string {
    return shapeArabic(text);
  }

  /** Convert an Arabic line to visual RTL order for raw ESC/POS printers. */
  visualRtlLine(text: string): string {
    return toVisualOrder(shapeArabic(text), "rtl");
  }

  /** Render bilingual receipt lines and a QR code matrix via @stackra/documents. */
  renderBilingual(input: BilingualReceiptInput): {
    readonly lines: readonly string[];
    readonly qrSize: number;
  } {
    const qr = encodeQr(input.qrPayload, "M");
    const lines = [
      input.storeNameEn,
      this.visualRtlLine(input.storeNameAr),
      `Receipt / إيصال: ${input.receiptNumber}`,
      `Total / الإجمالي: ${input.totalFormatted}`,
      `VAT / ضريبة القيمة المضافة: ${input.vatFormatted}`,
    ];
    return { lines, qrSize: qr.length };
  }
}
