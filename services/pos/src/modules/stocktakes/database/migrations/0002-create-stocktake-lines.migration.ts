/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stocktake lines table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates stocktake lines. */
export class CreateStocktakeLinesMigration extends Migration {
  /** Documents the CreateStocktakeLinesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stocktake_lines", (t: Blueprint) => {
      t.hasPublicId("stl");
      t.belongsToTenant();
      t.timestamps();
      t.string("stocktake_id", 33).notNull().comment("Parent stocktake.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("counted").nullable().comment("Counted units, or null when uncounted.");
      t.integer("captured_version").notNull().default(0).comment("Stock version at count start.");
      t.unique(["tenant_id", "stocktake_id", "sku"]);
    });
  }
}
