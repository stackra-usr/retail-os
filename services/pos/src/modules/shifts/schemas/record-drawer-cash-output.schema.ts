/**
 * Stackra file contract:
 * Purpose: Result of recording drawer cash.
 * Boundary: shift id and expected drawer total.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Drawer cash recorded. */
export class RecordDrawerCashOutput extends Schema {
  /** Expected drawer total after the movement. */
  @Int({ min: 0 })
  expectedMinor!: number;

  /** Shift whose drawer changed. */
  shiftId!: string;
}
