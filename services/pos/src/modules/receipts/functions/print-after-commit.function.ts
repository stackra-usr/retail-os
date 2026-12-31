/**
 * Stackra file contract:
 * Purpose: Print a receipt only after the sale has committed.
 * Boundary: printer failure does not roll back the sale. Reprint keeps the issued number.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
/** Documents the printAfterCommit declaration in this file. */
export function printAfterCommit(
  committed: boolean,
  printerOk: boolean,
): { printed: boolean; reprint: boolean } {
  if (!committed) return { printed: false, reprint: false };
  if (!printerOk) return { printed: false, reprint: true };
  return { printed: true, reprint: false };
}
