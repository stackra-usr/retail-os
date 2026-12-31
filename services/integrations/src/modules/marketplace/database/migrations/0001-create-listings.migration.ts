/**
 * Stackra file contract:
 * Purpose: Create the marketplace listings table.
 * Boundary: schema only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateListingsMigration declaration in this file. */
export class CreateListingsMigration extends Migration {
  /** Documents the CreateListingsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("listings", (t: Blueprint) => {
      t.hasPublicId("lst");
      t.timestamps();
      t.string("publisher_id", 33).notNull().comment("Publisher that owns the listing.");
      t.string("app_key", 64).notNull().comment("Stable app key.");
      t.string("name", 120).notNull().comment("Display name.");
      t.string("shelf", 16).notNull().default("app").comment("connector, app or extension.");
      t.integer("major").notNull().default(1).comment("Major version.");
      t.string("scopes", 200)
        .notNull()
        .default("sales.read")
        .comment("Comma-separated requested scopes.");
      t.string("status", 20)
        .notNull()
        .default("draft")
        .comment("draft, review, published or suspended.");
      t.unique(["app_key", "major"]);
      t.index(["status", "shelf"]);
    });
  }
}
