/**
 * Stackra file contract:
 * Purpose: Input payload for bilingual Arabic/English receipt rendering via @stackra/documents.
 * Boundary: data type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Bilingual receipt line data for thermal or HTML rendering. */
export interface BilingualReceiptInput {
  /** Issued receipt number (e.g. RCP-000001). */
  readonly receiptNumber: string;
  /** Store name in Arabic. */
  readonly storeNameAr: string;
  /** Store name in English. */
  readonly storeNameEn: string;
  /** Formatted gross total (e.g. "114.00 EGP"). */
  readonly totalFormatted: string;
  /** Formatted VAT amount (e.g. "14.00 EGP"). */
  readonly vatFormatted: string;
  /** QR code payload (e.g. Egypt ETA e-receipt share URL). */
  readonly qrPayload: string;
}
