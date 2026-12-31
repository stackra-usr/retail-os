/**
 * Stackra file contract:
 * Purpose: Input for closing a shift.
 * Boundary: counted cash and optional variance reason.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Close one shift. */
export class CloseShiftInput extends Schema {
  /** Counted drawer cash in minor units. */
  @Int({ min: 0 })
  countedMinor!: number;

  /** Required when the drawer does not balance. */
  @Str({ max: 200 })
  reason = "";

  /** Shift to close. */
  shiftId!: PublicId<"shf">;
}
