/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned organizations table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates organizations. */
export class CreateOrganizationsMigration extends Migration {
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
