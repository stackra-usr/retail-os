/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned loyalty accounts table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates loyalty accounts. */
export class CreateLoyaltyAccountsMigration extends Migration {
  /** Documents the CreateLoyaltyAccountsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("loyalty_accounts", (t: Blueprint) => {
      t.hasPublicId("lya");
      t.belongsToTenant();
      t.timestamps();
      t.string("customer_id", 33).notNull().comment("Customer who owns the account.");
      t.integer("points").notNull().default(0).comment("Available points.");
      t.unique(["tenant_id", "customer_id"]);
    });
  }
}
