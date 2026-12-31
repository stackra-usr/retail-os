/**
 * Stackra file contract:
 * Purpose: Result of closing a shift.
 * Boundary: state only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Closed or reviewed shift. */
export class CloseShiftOutput extends Schema {
  shiftId!: string;

  state!: string;
}
