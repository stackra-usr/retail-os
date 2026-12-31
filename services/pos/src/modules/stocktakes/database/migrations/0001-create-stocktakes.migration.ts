/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stocktakes table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateStocktakesMigration declaration in this file. */
export class CreateStocktakesMigration extends Migration {
  /** Documents the CreateStocktakesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stocktakes", (t: Blueprint) => {
      t.hasPublicId("stt");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store being counted.");
      t.string("state", 16).notNull().default("open").comment("Stocktake state.");
      t.index(["store_id", "state"]);
    });
  }
}
