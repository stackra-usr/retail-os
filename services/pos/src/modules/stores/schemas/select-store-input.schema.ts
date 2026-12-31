/**
 * Stackra file contract:
 * Purpose: Input for selecting a store.
 * Boundary: store id only. Tenant comes from the call.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Select one authorized store. */
export class SelectStoreInput extends Schema {
  /** Documents the SelectStoreInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
