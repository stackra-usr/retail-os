/**
 * Stackra file contract:
 * Purpose: Append ledger lines.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { LedgerEntry } from "#modules/finance/models/ledger-entry.model";

/** Ledger rows of the running tenant. */
export class LedgerEntryRecordService extends CrudService<LedgerEntry> {}
