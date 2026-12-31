/**
 * Stackra file contract:
 * Purpose: Store the local staff session token in memory until hosted identity is live.
 * Boundary: process memory only. No secure storage yet.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */
import { staffToken } from "./staff-token.store";

/** Store the local staff bearer token. */
export function setSessionToken(value: string): void {
  staffToken.value = value.trim();
}
