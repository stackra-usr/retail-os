/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned store grants table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates store grants. */
export class CreateStoreGrantsMigration extends Migration {
  /** Documents the CreateStoreGrantsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("store_grants", (t: Blueprint) => {
      t.hasPublicId("grn");
      t.belongsToTenant();
      t.timestamps();
      t.string("user_id", 33).notNull().comment("Staff user id.");
      t.string("store_id", 33)
        .notNull()
        .default("")
        .comment("Store id, or empty for organization-wide owner access.");
      t.string("role", 32).notNull().default("cashier").comment("Role this grant carries.");
      t.boolean("active")
        .notNull()
        .default(true)
        .comment("Whether the grant currently authorizes access.");
      t.index(["user_id", "store_id"]);
      t.index(["user_id", "active"]);
    });
  }
}
