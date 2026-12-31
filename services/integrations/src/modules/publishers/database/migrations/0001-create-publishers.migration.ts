/**
 * Stackra file contract:
 * Purpose: Create the marketplace publishers table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreatePublishersMigration declaration in this file. */
export class CreatePublishersMigration extends Migration {
  /** Documents the CreatePublishersMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("publishers", (t: Blueprint) => {
      t.hasPublicId("pub");
      t.timestamps();
      t.string("name", 120).notNull().comment("Display name.");
      t.string("owner_user_id", 33).notNull().comment("Verified owner user id.");
      t.boolean("verified")
        .notNull()
        .default(false)
        .comment("Whether ownership has been verified.");
      t.boolean("suspended")
        .notNull()
        .default(false)
        .comment("Whether the publisher is suspended.");
      t.index(["owner_user_id"]);
    });
  }
}
