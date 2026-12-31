/**
 * Stackra file contract:
 * Purpose: Input for starting a stocktake.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Start one stocktake. */
export class StartStocktakeInput extends Schema {
  /** Documents the StartStocktakeInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
