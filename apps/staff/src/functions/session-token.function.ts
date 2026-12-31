/**
 * Stackra file contract:
 * Purpose: Read the local staff session token kept in memory until hosted identity is live.
 * Boundary: process memory only. No secure storage yet.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */
import { staffToken } from "./staff-token.store";

/** Current staff bearer token. */
export function sessionToken(): string {
  return staffToken.value;
}
