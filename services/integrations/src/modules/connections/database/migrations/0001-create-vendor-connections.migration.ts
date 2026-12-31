/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned vendor connections table.
 * Boundary: schema only. Credential references only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates vendor connections. */
export class CreateVendorConnectionsMigration extends Migration {
  /** Documents the CreateVendorConnectionsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("vendor_connections", (t: Blueprint) => {
      t.hasPublicId("vcn");
      t.belongsToTenant();
      t.timestamps();
      t.string("installation_id", 33).notNull().comment("Installation that owns the connection.");
      t.string("credential_ref", 120)
        .notNull()
        .comment("Credential reference, never a token value.");
      t.boolean("enabled").notNull().default(true).comment("Whether the connection may be used.");
      t.unique(["tenant_id", "installation_id"]);
    });
  }
}
