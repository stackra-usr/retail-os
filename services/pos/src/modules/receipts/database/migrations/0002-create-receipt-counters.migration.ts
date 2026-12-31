/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned receipt counters table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates receipt counters. */
export class CreateReceiptCountersMigration extends Migration {
  /** Documents the CreateReceiptCountersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("receipt_counters", (t: Blueprint) => {
      t.hasPublicId("rct");
      t.belongsToTenant();
      t.timestamps();
      t.integer("last_sequence").notNull().default(0).comment("Last issued sequence.");
      t.unique(["tenant_id"]);
    });
  }
}
