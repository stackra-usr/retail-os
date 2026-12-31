/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned shifts table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateShiftsMigration declaration in this file. */
export class CreateShiftsMigration extends Migration {
  /** Documents the CreateShiftsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("shifts", (t: Blueprint) => {
      t.hasPublicId("shf");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store of the shift.");
      t.string("device_id", 33).notNull().comment("Device working the shift.");
      t.string("cashier_user_id", 33).notNull().comment("Cashier who opened the shift.");
      t.integer("float_minor").notNull().default(0).comment("Opening float in minor units.");
      t.integer("expected_minor")
        .notNull()
        .default(0)
        .comment("Expected drawer total in minor units.");
      t.integer("counted_minor").nullable().comment("Counted drawer total at close, if counted.");
      t.string("state", 20).notNull().default("open").comment("open, closing, review or closed.");
      t.index(["device_id", "state"]);
      t.index(["store_id", "state"]);
    });
  }
}
