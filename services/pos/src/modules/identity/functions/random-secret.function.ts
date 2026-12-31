/**
 * Stackra file contract:
 * Purpose: Mint a high-entropy invitation token or device secret.
 * Boundary: random bytes only. The raw value is shown once.
 * Runtime: node
 * Governing contract: ADR 0173
 */
import { randomBytes } from "node:crypto";

/** A high-entropy token or device secret. */
export function randomSecret(): string {
  return randomBytes(32).toString("base64url");
}
