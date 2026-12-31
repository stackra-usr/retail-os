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
  deviceId!: PublicId<"dev">;

  secret!: string;

  staffUserId!: PublicId<"usr">;

  pin!: string;
}
