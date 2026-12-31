/**
 * Stackra file contract:
 * Purpose: Result of a live store-access decision.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
/** Documents the StaffAccessDecision declaration in this file. */
export type StaffAccessDecision =
  | { allowed: true; role: string; store: string }
  | { allowed: false; reason: string };
