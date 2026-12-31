/**
 * Stackra file contract:
 * Purpose: Choose a bounded retry outcome after a webhook delivery attempt.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the DeliveryService declaration in this file. */
export class DeliveryService extends Service {
  /** Documents the DeliveryService outcome declaration in this file. */
  outcome(
    status: number,
    attempt: number,
    limit: number,
  ): "delivered" | "disable" | "retry" | "dead_letter" | "failed" {
    if (!Number.isSafeInteger(attempt) || !Number.isSafeInteger(limit) || attempt < 1 || limit < 1)
      throw new RangeError("invalid_attempt");
    if (status >= 200 && status < 300) return "delivered";
    if (status === 410) return "disable";
    if (status === 0 || status === 408 || status === 429 || (status >= 500 && status < 600))
      return attempt < limit ? "retry" : "dead_letter";
    return "failed";
  }
}
