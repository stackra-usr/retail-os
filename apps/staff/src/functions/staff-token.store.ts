/**
 * Stackra file contract:
 * Purpose: Hold the staff bearer token for the current process.
 * Boundary: mutable memory only. Not a public screen API.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */

/** In-memory staff token used by the local identity stand-in. */
export const staffToken = { value: "" };
