/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned stores table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateStoresMigration declaration in this file. */
export class CreateStoresMigration extends Migration {
  /** Documents the CreateStoresMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("stores", (t: Blueprint) => {
      t.hasPublicId("sto");
      t.belongsToTenant();
      t.timestamps();
      t.string("name", 120).notNull().comment("Display name of the store.");
      t.string("status", 20).notNull().default("open").comment("open, closed or suspended.");
      t.index(["status", "created_at"]);
    });
  }
}
