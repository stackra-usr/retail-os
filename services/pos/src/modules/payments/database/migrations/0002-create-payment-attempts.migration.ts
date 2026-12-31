/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned payment attempts table.
 * Boundary: schema only. No card data.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates payment attempts. */
export class CreatePaymentAttemptsMigration extends Migration {
  /** Documents the CreatePaymentAttemptsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("payment_attempts", (t: Blueprint) => {
      t.hasPublicId("pat");
      t.belongsToTenant();
      t.timestamps();
      t.string("provider_attempt_id", 80)
        .notNull()
        .comment("Provider attempt id assigned before the provider call.");
      t.string("sale_id", 33).notNull().default("").comment("Related sale, if known.");
      t.integer("amount_minor").notNull().comment("Amount in minor units.");
      t.string("state", 20)
        .notNull()
        .default("pending")
        .comment("pending, unknown, captured or declined.");
      t.index(["sale_id", "state"]);
    });
  }
}
