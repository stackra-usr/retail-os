/**
 * Stackra file contract:
 * Purpose: Result of creating a store.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Created store. */
export class CreateStoreOutput extends Schema {
  id!: string;

  name!: string;

  status!: string;
}
