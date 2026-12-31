/**
 * Stackra file contract:
 * Purpose: Supplier list.
 * Boundary: suppliers of the running tenant.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { SupplierView } from "#modules/suppliers/schemas/supplier-view.schema";

/** Documents the ListSuppliersOutput declaration in this file. */
export class ListSuppliersOutput extends Schema {
  /** Documents the ListSuppliersOutput suppliers declaration in this file. */
  suppliers!: SupplierView[];
}
