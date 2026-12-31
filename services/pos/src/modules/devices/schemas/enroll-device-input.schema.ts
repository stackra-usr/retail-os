/**
 * Stackra file contract:
 * Purpose: Input for enrolling a shared till.
 * Boundary: store and name. Requires individual sign-in.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Enroll one till at an authorized store. */
export class EnrollDeviceInput extends Schema {
  @Str({ max: 80 })
  name!: string;

  storeId!: PublicId<"sto">;
}
