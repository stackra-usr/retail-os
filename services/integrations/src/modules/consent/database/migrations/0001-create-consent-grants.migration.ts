/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned consent grants table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates consent grants. */
export class CreateConsentGrantsMigration extends Migration {
  /** Documents the CreateConsentGrantsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("consent_grants", (t: Blueprint) => {
      t.hasPublicId("cns");
      t.belongsToTenant();
      t.timestamps();
      t.string("app_key", 64).notNull().comment("App key.");
      t.string("store_id", 33).notNull().comment("Store that granted consent.");
      t.integer("major").notNull().default(1).comment("Major version consented.");
      t.string("scopes", 200).notNull().comment("Comma-separated consented scopes.");
      t.boolean("active").notNull().default(true).comment("Whether the grant is current.");
      t.index(["app_key", "store_id", "major"]);
    });
  }
}
