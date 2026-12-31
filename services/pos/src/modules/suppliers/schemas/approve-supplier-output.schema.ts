/**
 * Stackra file contract:
 * Purpose: Result of approving a supplier.
 * Boundary: ids and status.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ApproveSupplierOutput declaration in this file. */
export class ApproveSupplierOutput extends Schema {
  /** Documents the ApproveSupplierOutput supplierId declaration in this file. */
  supplierId!: string;

  /** Documents the ApproveSupplierOutput status declaration in this file. */
  status!: string;
}
