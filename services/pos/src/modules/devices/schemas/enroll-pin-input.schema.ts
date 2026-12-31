/**
 * Stackra file contract:
 * Purpose: Input for enrolling a staff PIN on a till.
 * Boundary: device secret and PIN. PIN is never stored in clear.
 * Runtime: isomorphic
 * Governing contract: ADR 0361
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Enrol a PIN after individual sign-in. */
export class EnrollPinInput extends Schema {
  deviceId!: PublicId<"dev">;

  secret!: string;

  pin!: string;
}
