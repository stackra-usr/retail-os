/**
 * Stackra file contract:
 * Purpose: Input for listing stocktakes at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List stocktakes for one store. */
export class ListStocktakesInput extends Schema {
  /** Store being counted. */
  storeId!: PublicId<"sto">;
}
