/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned products table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateProductsMigration declaration in this file. */
export class CreateProductsMigration extends Migration {
  /** Documents the CreateProductsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("products", (t: Blueprint) => {
      t.hasPublicId("prd");
      t.belongsToTenant();
      t.timestamps();
      t.string("sku", 64).notNull().comment("Stock keeping unit.");
      t.string("barcode", 64).notNull().comment("Exact barcode, including leading zeroes.");
      t.string("name", 120).notNull().comment("Display name.");
      t.integer("price_minor").notNull().comment("Tax-inclusive unit price in minor units.");
      t.integer("tax_bps").notNull().default(500).comment("Inclusive tax rate in basis points.");
      t.boolean("active").notNull().default(true).comment("Whether the product may be sold.");
      t.unique(["tenant_id", "sku"]);
      t.unique(["tenant_id", "barcode"]);
    });
  }
}
