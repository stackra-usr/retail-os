/**
 * Stackra file contract:
 * Purpose: Input for creating a supplier.
 * Boundary: name only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Create one supplier. */
export class CreateSupplierInput extends Schema {
  /** Documents the CreateSupplierInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;
}
