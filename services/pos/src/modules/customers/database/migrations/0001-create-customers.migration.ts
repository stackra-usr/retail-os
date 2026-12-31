/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned customers table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateCustomersMigration declaration in this file. */
export class CreateCustomersMigration extends Migration {
  /** Documents the CreateCustomersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("customers", (t: Blueprint) => {
      t.hasPublicId("cus");
      t.belongsToTenant();
      t.timestamps();
      t.string("name", 120).notNull().comment("Display name.");
      t.string("email", 200).notNull().comment("Contact email.");
      t.string("marketing", 16).notNull().default("unknown").comment("Marketing consent state.");
      t.boolean("suppressed").notNull().default(false).comment("Whether marketing is suppressed.");
      t.unique(["tenant_id", "email"]);
    });
  }
}
