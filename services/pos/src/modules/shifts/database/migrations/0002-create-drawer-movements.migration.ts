/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned drawer movements table.
 * Boundary: schema only. Append-only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates drawer movements. */
export class CreateDrawerMovementsMigration extends Migration {
  /** Documents the CreateDrawerMovementsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("drawer_movements", (t: Blueprint) => {
      t.hasPublicId("drm");
      t.belongsToTenant();
      t.timestamps();
      t.string("shift_id", 33).notNull().comment("Shift that owns the drawer.");
      t.string("kind", 16).notNull().comment("float, sale or refund.");
      t.integer("amount_minor").notNull().comment("Signed minor units.");
      t.index(["shift_id"]);
      t.appendOnly();
    });
  }
}
