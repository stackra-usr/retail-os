/**
 * Stackra file contract:
 * Purpose: Split a comma-separated scope list.
 * Boundary: parse only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Split stored scopes. */
export function splitScopes(value: string): string[] {
  return value
    .split(",")
    .map((scope) => scope.trim())
    .filter((scope) => scope.length > 0);
}
