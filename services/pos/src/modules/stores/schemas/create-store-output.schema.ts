/**
 * Stackra file contract:
 * Purpose: Result of creating a store.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreateStoreOutput declaration in this file. */
export class CreateStoreOutput extends Schema {
  /** Documents the CreateStoreOutput id declaration in this file. */
  id!: string;

  /** Documents the CreateStoreOutput name declaration in this file. */
  name!: string;

  /** Documents the CreateStoreOutput status declaration in this file. */
  status!: string;
}
