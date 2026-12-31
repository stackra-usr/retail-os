/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned suppliers table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateSuppliersMigration declaration in this file. */
export class CreateSuppliersMigration extends Migration {
  /** Documents the CreateSuppliersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("suppliers", (t: Blueprint) => {
      t.hasPublicId("sup");
      t.belongsToTenant();
      t.timestamps();
      t.string("name", 120).notNull().comment("Display name.");
      t.string("status", 16).notNull().default("pending").comment("Supplier approval state.");
      t.unique(["tenant_id", "name"]);
    });
  }
}
