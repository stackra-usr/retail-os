/**
 * Stackra file contract:
 * Purpose: Validate balanced journals and build @stackra/ledger JournalLine postings in one ISO 4217 currency.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0220, ADR 0294
 */
import { Service } from "@stackra/container";
import { type JournalLine, UnbalancedPostingError } from "@stackra/ledger";
import { Money } from "@stackra/money";
import type { LedgerEntry } from "#modules/finance/models/ledger-entry.model";

/** Journal balance checks and @stackra/ledger posting builder. */
export class LedgerService extends Service {
  /** Check whether lines form a balanced posting in one ISO 4217 currency. */
  balanced(currency: string, lines: readonly { currency: string; signedMinor: number }[]): boolean {
    if (!currency || lines.length < 2) return false;
    try {
      let sum = Money.zero(currency);
      for (const line of lines) {
        if (
          line.currency !== currency ||
          !Number.isSafeInteger(line.signedMinor) ||
          line.signedMinor === 0
        ) {
          return false;
        }
        sum = sum.plus(Money.ofMinor(line.signedMinor, line.currency));
      }
      return sum.minor === 0;
    } catch {
      return false;
    }
  }

  /** Build @stackra/ledger JournalLine entries or throw UnbalancedPostingError. */
  toJournalLines(
    journalId: string,
    currency: string,
    lines: readonly { account: string; signedMinor: number }[],
    kind = "journal",
    at: Date = new Date(),
  ): readonly JournalLine<LedgerEntry>[] {
    if (!currency || lines.length < 2) {
      throw UnbalancedPostingError.create({ lines: lines.length, total: 0 });
    }
    let total = Money.zero(currency);
    for (const line of lines) {
      if (!Number.isSafeInteger(line.signedMinor) || line.signedMinor === 0) {
        throw UnbalancedPostingError.create({ lines: lines.length, total: total.minor });
      }
      total = total.plus(Money.ofMinor(line.signedMinor, currency));
    }
    if (total.minor !== 0) {
      throw UnbalancedPostingError.create({ lines: lines.length, total: total.minor });
    }
    const validatedCurrency = total.currency;
    return lines.map((line) => ({
      account: line.account,
      amount: line.signedMinor,
      kind,
      reference: journalId,
      at,
      currency: validatedCurrency,
    }));
  }
}
