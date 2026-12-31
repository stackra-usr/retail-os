/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned promotions table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreatePromotionsMigration declaration in this file. */
export class CreatePromotionsMigration extends Migration {
  /** Documents the CreatePromotionsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("promotions", (t: Blueprint) => {
      t.hasPublicId("prm");
      t.belongsToTenant();
      t.timestamps();
      t.string("code", 32).notNull().comment("Promotion code.");
      t.string("name", 120).notNull().comment("Display name.");
      t.integer("discount_minor").notNull().default(0).comment("Fixed discount in minor units.");
      t.integer("starts_at").notNull().default(0).comment("Inclusive start, epoch milliseconds.");
      t.integer("ends_at").notNull().default(0).comment("Exclusive end, epoch milliseconds.");
      t.boolean("active").notNull().default(true).comment("Whether the promotion may apply.");
      t.unique(["tenant_id", "code"]);
    });
  }
}
