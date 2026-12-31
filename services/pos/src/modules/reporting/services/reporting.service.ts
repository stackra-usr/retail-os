/**
 * Stackra file contract:
 * Purpose: Derive net sales from posted sales and refunds in a single currency.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ReportingService declaration in this file. */
export class ReportingService extends Service {
  /** Documents the ReportingService net declaration in this file. */
  net(
    currency: string,
    entries: readonly { currency: string; amount: number; kind: "sale" | "refund" }[],
  ): number {
    return entries.reduce((sum, row) => {
      if (
        !currency ||
        row.currency !== currency ||
        !Number.isSafeInteger(row.amount) ||
        row.amount < 0
      )
        throw new RangeError("invalid_entry");
      const total = sum + (row.kind === "sale" ? row.amount : -row.amount);
      if (!Number.isSafeInteger(total)) throw new RangeError("overflow");
      return total;
    }, 0);
  }
}
