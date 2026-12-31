/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned bootstrap records table.
 * Boundary: schema only. Insert-only evidence.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates bootstrap records. */
export class CreateBootstrapRecordsMigration extends Migration {
  /** Documents the CreateBootstrapRecordsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("bootstrap_records", (t: Blueprint) => {
      t.hasPublicId("bts");
      t.belongsToTenant();
      t.timestamps();
      t.string("owner_user_id", 33).notNull().comment("Bootstrapped owner user id.");
      t.string("owner_email", 200).notNull().comment("Verified owner email at bootstrap.");
      t.string("issuer", 200).notNull().comment("Issuer of the owner account.");
      t.string("subject", 200).notNull().comment("Subject of the owner account.");
      t.unique(["tenant_id"]);
      t.appendOnly();
    });
  }
}
