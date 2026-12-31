/**
 * Stackra file contract:
 * Purpose: Result of creating a supplier.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreateSupplierOutput declaration in this file. */
export class CreateSupplierOutput extends Schema {
  /** Documents the CreateSupplierOutput supplierId declaration in this file. */
  supplierId!: string;
}
