/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stock transfers table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates stock transfers. */
export class CreateStockTransfersMigration extends Migration {
  /** Documents the CreateStockTransfersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stock_transfers", (t: Blueprint) => {
      t.hasPublicId("xfr");
      t.belongsToTenant();
      t.timestamps();
      t.string("from_store_id", 33).notNull().comment("Source store.");
      t.string("to_store_id", 33).notNull().comment("Destination store.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("quantity").notNull().comment("Units moved.");
      t.string("state", 16).notNull().default("posted").comment("Transfer state.");
      t.index(["from_store_id", "to_store_id"]);
    });
  }
}
