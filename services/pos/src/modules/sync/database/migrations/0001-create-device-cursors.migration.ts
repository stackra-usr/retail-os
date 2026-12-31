/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned device cursors table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates device cursors. */
export class CreateDeviceCursorsMigration extends Migration {
  /** Documents the CreateDeviceCursorsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("device_cursors", (t: Blueprint) => {
      t.hasPublicId("dcr");
      t.belongsToTenant();
      t.timestamps();
      t.string("device_id", 33).notNull().comment("Device whose queue this cursor tracks.");
      t.integer("last_sequence").notNull().default(0).comment("Last applied sequence.");
      t.unique(["tenant_id", "device_id"]);
    });
  }
}
