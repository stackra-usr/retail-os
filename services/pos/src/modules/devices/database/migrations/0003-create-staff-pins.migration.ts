/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned staff pins table.
 * Boundary: schema only. PIN digits are never stored.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates staff pins. */
export class CreateStaffPinsMigration extends Migration {
  /** Documents the CreateStaffPinsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("staff_pins", (t: Blueprint) => {
      t.hasPublicId("pin");
      t.belongsToTenant();
      t.timestamps();
      t.string("user_id", 33).notNull().comment("Staff user who owns the PIN.");
      t.string("pin_hash", 64).notNull().comment("SHA-256 of the PIN bound to the staff user.");
      t.unique(["tenant_id", "user_id"]);
    });
  }
}
