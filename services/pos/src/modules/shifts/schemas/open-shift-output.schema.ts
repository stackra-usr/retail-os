/**
 * Stackra file contract:
 * Purpose: Result of opening a shift.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the OpenShiftOutput declaration in this file. */
export class OpenShiftOutput extends Schema {
  /** Documents the OpenShiftOutput shiftId declaration in this file. */
  shiftId!: string;

  /** Documents the OpenShiftOutput state declaration in this file. */
  state!: string;
}
