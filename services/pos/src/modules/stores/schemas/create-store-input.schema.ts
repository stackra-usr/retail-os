/**
 * Stackra file contract:
 * Purpose: Input for creating a store.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Create one store in the current tenant. */
export class CreateStoreInput extends Schema {
  /** Documents the CreateStoreInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;
}
