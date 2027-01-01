/**
 * Stackra file contract:
 * Purpose: Add @stackra/ledger Journal<LedgerEntry> columns (kind, at) to ledger_entries.
 * Boundary: additive schema migration only; existing rows get default kind='journal' and nullable at.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0220, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Adds kind and at columns required by @stackra/ledger Journal<LedgerEntry>. */
export class AddLedgerJournalColumnsMigration extends Migration {
  /** Add kind and at columns safely without locking or breaking existing rows. */
  up(schema: SchemaBuilder): void {
    schema.table("ledger_entries", (t: Blueprint) => {
      t.string("kind", 32).notNull().default("journal").comment("Ledger entry kind.");
      t.timestamp("at").nullable().comment("When the journal posting occurred.");
    });
  }
}
