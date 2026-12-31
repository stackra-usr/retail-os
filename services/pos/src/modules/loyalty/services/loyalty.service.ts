/**
 * Stackra file contract:
 * Purpose: Prevent redemption beyond available points.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class LoyaltyService extends Service {
  redeem(available: number, points: number): number {
    if (
      !Number.isSafeInteger(available) ||
      !Number.isSafeInteger(points) ||
      points < 1 ||
      points > available
    )
      throw new RangeError("invalid_redemption");
    return available - points;
  }
}
