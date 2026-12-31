/**
 * Stackra file contract:
 * Purpose: Input for finalizing a cash sale.
 * Boundary: scanned lines and tender only. Request key comes from Idempotency-Key.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, List, Schema } from "@stackra/validation";
import type { CashSaleLineInput } from "#modules/sales/schemas/cash-sale-line-input.schema";

/** Finalize one cash sale. */
export class FinalizeCashSaleInput extends Schema {
  /** Cash offered in minor units. */
  @Int({ min: 0 })
  tenderMinor!: number;

  /** Scanned lines. Catalog prices are applied on the server. */
  @List({
    min: 1,
    max: 100,
  })
  lines!: CashSaleLineInput[];

  /** Store of the sale. */
  storeId!: PublicId<"sto">;

  /** Open shift taking the payment. */
  shiftId!: PublicId<"shf">;

  /** Device finalizing the sale. */
  deviceId!: PublicId<"dev">;

  /** Whether the printer succeeded after the previous attempt. */
  printerOk = true;
}
