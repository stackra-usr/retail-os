/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned event subscriptions table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates event subscriptions. */
export class CreateEventSubscriptionsMigration extends Migration {
  /** Documents the CreateEventSubscriptionsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("event_subscriptions", (t: Blueprint) => {
      t.hasPublicId("sub");
      t.belongsToTenant();
      t.timestamps();
      t.string("installation_id", 33).notNull().comment("Installation that receives the event.");
      t.string("event_name", 64).notNull().comment("Event name.");
      t.boolean("active").notNull().default(true).comment("Whether the subscription is active.");
      t.unique(["tenant_id", "installation_id", "event_name"]);
    });
  }
}
