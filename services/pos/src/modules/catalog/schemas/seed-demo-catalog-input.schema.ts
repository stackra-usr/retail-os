/**
 * Stackra file contract:
 * Purpose: Input for seeding the demo catalog at one store.
 * Boundary: store id only. Product facts stay in the action seed list.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Seed the demo catalog for one store. */
export class SeedDemoCatalogInput extends Schema {
  /** Store that receives the demo products and opening stock. */
  storeId!: PublicId<"sto">;
}
