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
  /** Documents the CloseShiftOutput shiftId declaration in this file. */
  shiftId!: string;

  /** Documents the CloseShiftOutput state declaration in this file. */
  state!: string;
}
