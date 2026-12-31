/**
 * Stackra file contract:
 * Purpose: Input for posting a balanced journal.
 * Boundary: journal id, currency and lines.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { List, Schema, Str } from "@stackra/validation";
import type { LedgerLineInput } from "#modules/finance/schemas/ledger-line-input.schema";

/** Post one journal. */
export class PostJournalInput extends Schema {
  /** Documents the PostJournalInput journalId declaration in this file. */
  @Str({ max: 40 })
  journalId!: string;

  /** Documents the PostJournalInput currency declaration in this file. */
  @Str({ max: 3 })
  currency!: string;

  /** Documents the PostJournalInput lines declaration in this file. */
  @List({
    min: 2,
    max: 20,
  })
  lines!: LedgerLineInput[];
}
