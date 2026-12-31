/**
 * Stackra file contract:
 * Purpose: Hash invitation tokens and device secrets. The raw value is never stored.
 * Boundary: SHA-256 hex digest only.
 * Runtime: node
 * Governing contract: ADR 0173
 */
import { createHash } from "node:crypto";

/** SHA-256 hex digest of `value`. */
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
