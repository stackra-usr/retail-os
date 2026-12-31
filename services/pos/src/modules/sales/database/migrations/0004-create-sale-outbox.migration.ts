/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned sale outbox table.
 * Boundary: schema only. Ids only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates sale outbox rows. */
export class CreateSaleOutboxMigration extends Migration {
  /** Documents the CreateSaleOutboxMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("sale_outbox", (t: Blueprint) => {
      t.hasPublicId("sox");
      t.belongsToTenant();
      t.timestamps();
      t.string("sale_id", 33).notNull().comment("Sale id.");
      t.string("store_id", 33).notNull().comment("Store id.");
      t.string("event_name", 64).notNull().default("sale.completed").comment("Event name.");
      t.unique(["tenant_id", "sale_id"]);
    });
  }
}
