/**
 * Stackra file contract:
 * Purpose: Result of posting a journal.
 * Boundary: journal id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the PostJournalOutput declaration in this file. */
export class PostJournalOutput extends Schema {
  /** Documents the PostJournalOutput journalId declaration in this file. */
  journalId!: string;
}
