/**
 * Stackra file contract:
 * Purpose: Input for listing catalog products at one store.
 * Boundary: store id only. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List products for one store. */
export class ListProductsInput extends Schema {
  /** Store whose stock is listed with each product. */
  storeId!: PublicId<"sto">;
}
