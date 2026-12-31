/**
 * Stackra file contract:
 * Purpose: Cap a return by remaining sold units and remaining refundable tender independently.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ReturnService declaration in this file. */
export class ReturnService extends Service {
  /** Documents the ReturnService withinLimit declaration in this file. */
  withinLimit(
    units: number,
    remainingUnits: number,
    refund: number,
    remainingPaid: number,
  ): boolean {
    return (
      [units, remainingUnits, refund, remainingPaid].every(Number.isSafeInteger) &&
      units > 0 &&
      units <= remainingUnits &&
      refund >= 0 &&
      refund <= remainingPaid
    );
  }
}
