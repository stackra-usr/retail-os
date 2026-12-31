/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned sales table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateSalesMigration declaration in this file. */
export class CreateSalesMigration extends Migration {
  /** Documents the CreateSalesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("sales", (t: Blueprint) => {
      t.hasPublicId("sal");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store of the sale.");
      t.string("shift_id", 33).notNull().comment("Shift that took the payment.");
      t.string("device_id", 33).notNull().comment("Device that finalized the sale.");
      t.string("cashier_user_id", 33).notNull().comment("Cashier who finalized the sale.");
      t.string("request_key", 80).notNull().comment("Caller request key.");
      t.string("fingerprint", 64).notNull().comment("Canonical payload fingerprint.");
      t.integer("total_minor").notNull().default(0).comment("Tax-inclusive total in minor units.");
      t.integer("tax_minor").notNull().default(0).comment("Included tax in minor units.");
      t.string("receipt_id", 33).notNull().default("").comment("Issued receipt id.");
      t.string("state", 20).notNull().default("finalized").comment("finalized after commit.");
      t.unique(["tenant_id", "request_key"]);
      t.index(["shift_id"]);
    });
  }
}
