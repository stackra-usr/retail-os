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
  deviceId!: string;

  staffUserId!: string;

  locked!: boolean;
}
