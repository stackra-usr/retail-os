/**
 * Stackra file contract:
 * Purpose: Loyalty point validation and @stackra/loyalty-kit helpers (memberId, stampCardProgress).
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import { memberId, stampCardProgress, type StampCardProgress } from "@stackra/loyalty-kit";
import type { MemberId } from "@stackra/loyalty-kit/contracts";

/** Loyalty rules and @stackra/loyalty-kit helpers. */
export class LoyaltyService extends Service {
  /** Validate and compute remaining points after redemption. */
  redeem(available: number, points: number): number {
    if (
      !Number.isSafeInteger(available) ||
      !Number.isSafeInteger(points) ||
      points < 1 ||
      points > available
    ) {
      throw new RangeError("invalid_redemption");
    }
    return available - points;
  }

  /** Brand a customer id as a @stackra/loyalty-kit MemberId. */
  toMemberId(customerId: string): MemberId {
    return memberId(customerId);
  }

  /** Compute stamp-card progress via @stackra/loyalty-kit. */
  stampCard(balance: number, perCard: number): StampCardProgress {
    return stampCardProgress(balance, perCard);
  }
}
