/**
 * Stackra file contract:
 * Purpose: Input for recording a drawer cash-in or cash-out.
 * Boundary: shift, kind and amount. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Record drawer cash. */
export class RecordDrawerCashInput extends Schema {
  /** Amount moved in minor units. */
  @Int({ min: 1 })
  amountMinor!: number;

  /** `cash_in` or `cash_out`. */
  @Str({ max: 16 })
  kind!: string;

  /** Open shift whose drawer changes. */
  shiftId!: PublicId<"shf">;
}
