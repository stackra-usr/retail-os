/**
 * Stackra file contract:
 * Purpose: Require renewed merchant approval for major upgrades and additional permissions.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ConsentService declaration in this file. */
export class ConsentService extends Service {
  /** Documents the ConsentService decide declaration in this file. */
  decide(
    release: { app: string; major: number; scopes: readonly string[] },
    allowed: readonly string[],
    current?: { app: string; major: number; scopes: readonly string[] },
  ): "reject" | "consent" | "compatible" {
    if (
      !release.app ||
      !Number.isSafeInteger(release.major) ||
      release.major < 0 ||
      release.scopes.some((scope) => !scope || !allowed.includes(scope))
    )
      return "reject";
    if (
      !current ||
      release.app !== current.app ||
      current.major !== release.major ||
      release.scopes.some((s) => !current.scopes.includes(s))
    )
      return "consent";
    return "compatible";
  }
}
