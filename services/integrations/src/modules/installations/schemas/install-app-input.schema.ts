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
  /** Documents the InstallAppInput major declaration in this file. */
  @Int({ min: 0 })
  major!: number;

  /** Documents the InstallAppInput appKey declaration in this file. */
  @Str({ max: 64 })
  appKey!: string;

  /** Documents the InstallAppInput credentialRef declaration in this file. */
  @Str({ max: 120 })
  credentialRef = "";

  /** Documents the InstallAppInput storeId declaration in this file. */
  storeId!: string;
}
