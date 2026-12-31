/**
 * Stackra file contract:
 * Purpose: Narrow a persisted shift state to the domain union.
 * Boundary: unknown values fail closed as closed.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { ShiftState } from "#modules/shifts/types/shift-state.type";

/** Narrow a stored shift state. */
export function shiftState(value: string): ShiftState {
  if (value === "open" || value === "closing" || value === "review" || value === "closed") {
    return value;
  }
  return "closed";
}
