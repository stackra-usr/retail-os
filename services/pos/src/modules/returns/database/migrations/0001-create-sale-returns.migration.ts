/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned sale returns table.
 * Boundary: schema only. Refund money and restocked units stay separate.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates sale returns. */
export class CreateSaleReturnsMigration extends Migration {
  /** Documents the CreateSaleReturnsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("sale_returns", (t: Blueprint) => {
      t.hasPublicId("rtn");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Original sale.");
      t.integer("units_restocked").notNull().default(0).comment("Units restocked.");
      t.integer("refund_minor").notNull().default(0).comment("Money refunded in minor units.");
      t.index(["sale_id"]);
    });
  }
}
