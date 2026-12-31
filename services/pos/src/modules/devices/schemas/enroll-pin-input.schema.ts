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
  /** Documents the EnrollPinInput deviceId declaration in this file. */
  deviceId!: PublicId<"dev">;

  /** Documents the EnrollPinInput secret declaration in this file. */
  secret!: string;

  /** Documents the EnrollPinInput pin declaration in this file. */
  pin!: string;
}
