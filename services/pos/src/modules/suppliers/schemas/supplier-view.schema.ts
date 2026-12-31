/**
 * Stackra file contract:
 * Purpose: One supplier as lists read it.
 * Boundary: name and status.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One supplier row. */
export class SupplierView extends Schema {
  /** Documents the SupplierView supplierId declaration in this file. */
  supplierId!: string;

  /** Documents the SupplierView name declaration in this file. */
  name!: string;

  /** Documents the SupplierView status declaration in this file. */
  status!: string;
}
