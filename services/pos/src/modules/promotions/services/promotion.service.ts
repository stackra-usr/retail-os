/**
 * Stackra file contract:
 * Purpose: Check a promotion's half-open eligibility window.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the PromotionService declaration in this file. */
export class PromotionService extends Service {
  /** Documents the PromotionService active declaration in this file. */
  active(start: number, end: number, now: number): boolean {
    return [start, end, now].every(Number.isSafeInteger) && start <= now && now < end;
  }
}
