/**
 * Stackra file contract:
 * Purpose: Input for switching staff on an enrolled till.
 * Boundary: device, secret, target staff and PIN.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Switch the till to another staff member. */
export class SwitchStaffInput extends Schema {
  /** Documents the SwitchStaffInput deviceId declaration in this file. */
  deviceId!: PublicId<"dev">;

  /** Documents the SwitchStaffInput secret declaration in this file. */
  secret!: string;

  /** Documents the SwitchStaffInput staffUserId declaration in this file. */
  staffUserId!: PublicId<"usr">;

  /** Documents the SwitchStaffInput pin declaration in this file. */
  pin!: string;
}
