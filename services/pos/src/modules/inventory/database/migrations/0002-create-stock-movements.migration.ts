/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stock movements table.
 * Boundary: schema only. Append-only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates stock movements. */
export class CreateStockMovementsMigration extends Migration {
  /** Documents the CreateStockMovementsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stock_movements", (t: Blueprint) => {
      t.hasPublicId("smv");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store whose stock changed.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("delta").notNull().comment("Signed unit change.");
      t.string("reason", 32).notNull().comment("Why the stock moved.");
      t.string("sale_id", 33)
        .notNull()
        .default("")
        .comment("Sale that caused the movement, if any.");
      t.index(["sale_id"]);
      t.index(["store_id", "sku"]);
      t.appendOnly();
    });
  }
}
