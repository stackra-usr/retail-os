/**
 * Stackra file contract:
 * Purpose: Validate delivery quantity against the outstanding order.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class PurchasingService extends Service {
  remaining(ordered: number, received: number, delivery: number): number {
    if (
      ![ordered, received, delivery].every(Number.isSafeInteger) ||
      received < 0 ||
      delivery <= 0 ||
      delivery > ordered - received
    )
      throw new RangeError("invalid_delivery");
    return ordered - received - delivery;
  }
}
