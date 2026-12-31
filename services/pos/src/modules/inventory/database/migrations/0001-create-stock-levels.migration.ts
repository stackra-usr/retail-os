/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stock levels table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates stock levels. */
export class CreateStockLevelsMigration extends Migration {
  /** Documents the CreateStockLevelsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stock_levels", (t: Blueprint) => {
      t.hasPublicId("stk");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store that holds the units.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("on_hand").notNull().default(0).comment("Units on hand.");
      t.integer("version")
        .notNull()
        .default(0)
        .comment("Optimistic version locked during checkout.");
      t.unique(["tenant_id", "store_id", "sku"]);
    });
  }
}
