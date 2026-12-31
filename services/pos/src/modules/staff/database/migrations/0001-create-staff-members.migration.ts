/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned staff members table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates staff members. */
export class CreateStaffMembersMigration extends Migration {
  /** Documents the CreateStaffMembersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("staff_members", (t: Blueprint) => {
      t.hasPublicId("stf");
      t.belongsToTenant();
      t.timestamps();
      t.string("user_id", 33).notNull().comment("Stable Stackra user id.");
      t.string("issuer", 200).notNull().comment("Identity provider issuer.");
      t.string("subject", 200).notNull().comment("Identity provider subject.");
      t.string("email", 200).notNull().comment("Verified staff email.");
      t.string("role", 32).notNull().default("cashier").comment("Assigned staff role.");
      t.string("status", 20).notNull().default("active").comment("active or disabled.");
      t.unique(["tenant_id", "user_id"]);
      t.unique(["tenant_id", "issuer", "subject"]);
      t.index(["status"]);
    });
  }
}
