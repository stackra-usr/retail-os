/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned ledger entries table.
 * Boundary: schema only. Append-only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Creates ledger entries. */
export class CreateLedgerEntriesMigration extends Migration {
  /** Documents the CreateLedgerEntriesMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("ledger_entries", (t: Blueprint) => {
      t.hasPublicId("led");
      t.belongsToTenant();
      t.timestamps();
      t.string("journal_id", 40).notNull().comment("Journal that must balance.");
      t.string("account", 32).notNull().comment("Account code.");
      t.string("currency", 3).notNull().comment("ISO currency.");
      t.integer("signed_minor").notNull().comment("Signed minor units.");
      t.index(["journal_id"]);
      t.appendOnly();
    });
  }
}
