/**
 * Stackra file contract:
 * Purpose: Input for installing a published app at one store.
 * Boundary: credential reference only. No token values.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Install one app. */
export class InstallAppInput extends Schema {
  @Int({ min: 0 })
  major!: number;

  @Str({ max: 64 })
  appKey!: string;

  @Str({ max: 120 })
  credentialRef = "";

  storeId!: string;
}
