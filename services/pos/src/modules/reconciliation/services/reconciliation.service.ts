/**
 * Stackra file contract:
 * Purpose: Classify drawer variance for closing under the store policy.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ReconciliationService declaration in this file. */
export class ReconciliationService extends Service {
  /** Documents the ReconciliationService close declaration in this file. */
  close(
    expected: number,
    counted: number,
    threshold: number,
    reason: string,
  ): "reason_required" | "review" | "closed" {
    if (![expected, counted, threshold].every((n) => Number.isSafeInteger(n) && n >= 0))
      throw new RangeError("invalid_drawer");
    const difference = counted - expected;
    if (difference !== 0 && !reason.trim()) return "reason_required";
    return Math.abs(difference) > threshold ? "review" : "closed";
  }
}
