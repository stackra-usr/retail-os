/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned tenders table.
 * Boundary: schema only. No card data.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateTendersMigration declaration in this file. */
export class CreateTendersMigration extends Migration {
  /** Documents the CreateTendersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("tenders", (t: Blueprint) => {
      t.hasPublicId("tnd");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Parent sale.");
      t.string("method", 16).notNull().default("cash").comment("Tender method.");
      t.integer("amount_minor").notNull().comment("Amount offered in minor units.");
      t.integer("change_minor").notNull().default(0).comment("Change returned in minor units.");
      t.index(["sale_id"]);
    });
  }
}
