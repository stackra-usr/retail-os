/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned till sessions table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates till sessions. */
export class CreateTillSessionsMigration extends Migration {
  /** Documents the CreateTillSessionsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("till_sessions", (t: Blueprint) => {
      t.hasPublicId("tls");
      t.belongsToTenant();
      t.timestamps();
      t.string("device_id", 33).notNull().comment("Enrolled device.");
      t.string("staff_user_id", 33)
        .notNull()
        .default("")
        .comment("Staff currently working the till.");
      t.boolean("locked").notNull().default(true).comment("Whether the till is idle-locked.");
      t.timestamp("last_activity_at").notNull().comment("Last staff activity.");
      t.unique(["tenant_id", "device_id"]);
    });
  }
}
