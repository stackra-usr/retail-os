/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned organizations table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateOrganizationsMigration declaration in this file. */
export class CreateOrganizationsMigration extends Migration {
  /** Documents the CreateOrganizationsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("organizations", (t: Blueprint) => {
      t.hasPublicId("org");
      t.belongsToTenant();
      t.timestamps();
      t.string("name", 120).notNull().comment("Display name of the organization.");
      t.string("status", 20).notNull().default("active").comment("active or suspended.");
      t.unique(["tenant_id"]);
      t.index(["status"]);
    });
  }
}
