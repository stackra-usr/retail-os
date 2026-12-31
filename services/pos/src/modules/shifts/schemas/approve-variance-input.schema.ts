/**
 * Stackra file contract:
 * Purpose: Input for a second approver closing a reviewed shift.
 * Boundary: shift id only. Approver comes from the call.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Approve a reviewed shift. */
export class ApproveVarianceInput extends Schema {
  /** Documents the ApproveVarianceInput shiftId declaration in this file. */
  shiftId!: PublicId<"shf">;
}
