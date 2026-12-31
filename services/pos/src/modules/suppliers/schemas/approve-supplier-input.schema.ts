/**
 * Stackra file contract:
 * Purpose: Input for approving a supplier.
 * Boundary: supplier id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Approve one supplier. */
export class ApproveSupplierInput extends Schema {
  /** Documents the ApproveSupplierInput supplierId declaration in this file. */
  supplierId!: PublicId<"sup">;
}
