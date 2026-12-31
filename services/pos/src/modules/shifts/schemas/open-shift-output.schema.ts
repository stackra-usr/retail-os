/**
 * Stackra file contract:
 * Purpose: Result of opening a shift.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Opened shift. */
export class OpenShiftOutput extends Schema {
  shiftId!: string;

  state!: string;
}
