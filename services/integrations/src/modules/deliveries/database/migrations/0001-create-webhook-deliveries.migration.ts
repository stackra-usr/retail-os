/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned webhook deliveries table.
 * Boundary: schema only. Ids only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates webhook deliveries. */
export class CreateWebhookDeliveriesMigration extends Migration {
  /** Documents the CreateWebhookDeliveriesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("webhook_deliveries", (t: Blueprint) => {
      t.hasPublicId("dlv");
      t.belongsToTenant();
      t.timestamps();
      t.string("event_id", 80).notNull().comment("Stable event id reused on retry.");
      t.string("installation_id", 33).notNull().comment("Installation that receives the event.");
      t.string("store_id", 33).notNull().comment("Store of the committed sale.");
      t.string("event_name", 64).notNull().default("sale.completed").comment("Event name.");
      t.integer("attempts").notNull().default(0).comment("Attempt count.");
      t.string("state", 20)
        .notNull()
        .default("pending")
        .comment("pending, delivered, retry, dead_letter, cancelled or failed.");
      t.unique(["tenant_id", "event_id"]);
      t.index(["installation_id", "state"]);
    });
  }
}
