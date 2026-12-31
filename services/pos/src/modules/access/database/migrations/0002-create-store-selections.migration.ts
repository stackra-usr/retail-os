/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned store selections table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates store selections. */
export class CreateStoreSelectionsMigration extends Migration {
  /** Documents the CreateStoreSelectionsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("store_selections", (t: Blueprint) => {
      t.hasPublicId("sel");
      t.belongsToTenant();
      t.timestamps();
      t.string("user_id", 33).notNull().comment("Staff user id.");
      t.string("store_id", 33).notNull().comment("Selected store.");
      t.unique(["tenant_id", "user_id"]);
    });
  }
}
