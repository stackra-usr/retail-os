/**
 * Stackra file contract:
 * Purpose: Input payload for constructing an Egypt ETA FiscalDocument via @stackra/fiscal.
 * Boundary: data type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294, ADR 0364
 */

/** Sale data needed to construct an Egypt ETA B2C FiscalDocument. */
export interface EtaReceiptInput {
  /** Unique document UUID. */
  readonly id: string;
  /** Sequential receipt number from ReceiptService. */
  readonly number: string;
  /** Issue timestamp. */
  readonly issuedAt: Date;
  /** ISO 4217 currency code (e.g. "EGP"). */
  readonly currency: string;
  /** VAT rate in basis points (e.g. 1400 for 14% Egypt VAT). */
  readonly vatRateBps: number;
  /** Legal seller name. */
  readonly sellerName: string;
  /** Egypt ETA tax registration number (RIN). */
  readonly sellerTaxId: string;
  /** Sale lines with pre-computed gross and tax minor units. */
  readonly lines: readonly {
    readonly id: string;
    readonly description: string;
    readonly quantity: number;
    readonly grossMinor: number;
    readonly taxMinor: number;
    readonly sku: string;
  }[];
}
