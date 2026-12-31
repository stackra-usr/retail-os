/**
 * Stackra file contract:
 * Purpose: Join scopes into a stable comma-separated list.
 * Boundary: format only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Join scopes for storage. */
export function joinScopes(scopes: readonly string[]): string {
  return [...new Set(scopes.map((scope) => scope.trim()).filter((scope) => scope.length > 0))]
    .toSorted((a, b) => a.localeCompare(b))
    .join(",");
}
