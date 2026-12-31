/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned installations table.
 * Boundary: schema only. No credential values.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateInstallationsMigration declaration in this file. */
export class CreateInstallationsMigration extends Migration {
  /** Documents the CreateInstallationsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("installations", (t: Blueprint) => {
      t.hasPublicId("ins");
      t.belongsToTenant();
      t.timestamps();
      t.string("app_key", 64).notNull().comment("App key.");
      t.string("store_id", 33).notNull().comment("Store of the installation.");
      t.string("scopes", 200).notNull().comment("Comma-separated granted scopes.");
      t.string("credential_ref", 120)
        .notNull()
        .default("")
        .comment("Credential reference, never a token value.");
      t.string("state", 20)
        .notNull()
        .default("pending")
        .comment("pending, active, paused or revoked.");
      t.index(["app_key", "store_id"]);
    });
  }
}
