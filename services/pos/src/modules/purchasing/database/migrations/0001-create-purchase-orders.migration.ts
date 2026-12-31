/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned purchase orders table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates purchase orders. */
export class CreatePurchaseOrdersMigration extends Migration {
  /** Documents the CreatePurchaseOrdersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("purchase_orders", (t: Blueprint) => {
      t.hasPublicId("por");
      t.belongsToTenant();
      t.timestamps();
      t.string("supplier_id", 33).notNull().comment("Supplier of the order.");
      t.string("store_id", 33).notNull().comment("Store that will receive the units.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("ordered").notNull().comment("Units ordered.");
      t.integer("received").notNull().default(0).comment("Units received.");
      t.string("state", 16).notNull().default("open").comment("Order state.");
      t.index(["store_id", "state"]);
    });
  }
}
