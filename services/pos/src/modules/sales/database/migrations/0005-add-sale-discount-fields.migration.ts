/**
 * Stackra file contract:
 * Purpose: Add customer, promotion and discount columns to sales.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Adds sale discount fields. */
export class AddSaleDiscountFieldsMigration extends Migration {
  /** Adds the customer, promotion and discount columns. */
  up(schema: SchemaBuilder): void {
    schema.table("sales", (t: Blueprint) => {
      t.string("customer_id", 33).notNull().default("").comment("Customer attached to the sale.");
      t.string("promotion_code", 32)
        .notNull()
        .default("")
        .comment("Promotion code applied to the sale.");
      t.integer("discount_minor")
        .notNull()
        .default(0)
        .comment("Promotion discount in minor units.");
    });
  }
}
