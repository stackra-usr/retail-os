/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned devices table.
 * Boundary: schema only. Device secrets are stored as hashes.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateDevicesMigration declaration in this file. */
export class CreateDevicesMigration extends Migration {
  /** Documents the CreateDevicesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("devices", (t: Blueprint) => {
      t.hasPublicId("dev");
      t.belongsToTenant();
      t.timestamps();
      t.string("store_id", 33).notNull().comment("Store this till belongs to.");
      t.string("name", 80).notNull().comment("Display name of the till.");
      t.string("secret_hash", 64).notNull().comment("SHA-256 of the device secret.");
      t.string("state", 20).notNull().default("pending").comment("pending, enrolled or revoked.");
      t.unique(["secret_hash"]);
      t.index(["store_id", "state"]);
    });
  }
}
