/**
 * Stackra file contract:
 * Purpose: Domain shift state union.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Domain shift state. */
export type ShiftState = "open" | "closing" | "review" | "closed";
