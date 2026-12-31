/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned receipts table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateReceiptsMigration declaration in this file. */
export class CreateReceiptsMigration extends Migration {
  /** Documents the CreateReceiptsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("receipts", (t: Blueprint) => {
      t.hasPublicId("rcp");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Parent sale.");
      t.string("store_id", 33).notNull().comment("Store that issued the receipt.");
      t.string("number", 32).notNull().comment("Issued receipt number.");
      t.boolean("print_failed")
        .notNull()
        .default(false)
        .comment("Whether a printer later failed after commit.");
      t.unique(["tenant_id", "sale_id"]);
      t.unique(["tenant_id", "number"]);
    });
  }
}
