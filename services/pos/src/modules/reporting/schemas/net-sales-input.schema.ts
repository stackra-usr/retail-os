/**
 * Stackra file contract:
 * Purpose: Input for net sales of one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Net sales for one store. */
export class NetSalesInput extends Schema {
  /** Documents the NetSalesInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
