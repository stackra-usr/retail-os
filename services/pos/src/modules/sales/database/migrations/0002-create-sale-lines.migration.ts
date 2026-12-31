/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned sale lines table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates sale lines. */
export class CreateSaleLinesMigration extends Migration {
  /** Documents the CreateSaleLinesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("sale_lines", (t: Blueprint) => {
      t.hasPublicId("sln");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Parent sale.");
      t.string("sku", 64).notNull().comment("Catalog SKU.");
      t.integer("quantity").notNull().comment("Units sold.");
      t.integer("price_minor").notNull().comment("Snapshot unit price in minor units.");
      t.integer("amount_minor").notNull().comment("Snapshot line amount in minor units.");
      t.integer("tax_minor").notNull().comment("Snapshot included tax in minor units.");
      t.index(["sale_id"]);
    });
  }
}
