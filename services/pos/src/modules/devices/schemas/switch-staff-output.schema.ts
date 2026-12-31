/**
 * Stackra file contract:
 * Purpose: Result of switching staff on a till.
 * Boundary: current staff only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Till after an explicit switch. */
export class SwitchStaffOutput extends Schema {
  /** Documents the SwitchStaffOutput deviceId declaration in this file. */
  deviceId!: string;

  /** Documents the SwitchStaffOutput staffUserId declaration in this file. */
  staffUserId!: string;

  /** Documents the SwitchStaffOutput locked declaration in this file. */
  locked!: boolean;
}
