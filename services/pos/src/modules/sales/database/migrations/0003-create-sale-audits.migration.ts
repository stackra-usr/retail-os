/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned sale audits table.
 * Boundary: schema only. Append-only ids.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates sale audits. */
export class CreateSaleAuditsMigration extends Migration {
  /** Documents the CreateSaleAuditsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("sale_audits", (t: Blueprint) => {
      t.hasPublicId("sau");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Sale id.");
      t.string("actor_user_id", 33).notNull().comment("Actor user id.");
      t.string("action_key", 64).notNull().comment("Action key.");
      t.index(["sale_id"]);
      t.appendOnly();
    });
  }
}
