/**
 * Stackra file contract:
 * Purpose: Require a balanced journal in one currency before posting.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the LedgerService declaration in this file. */
export class LedgerService extends Service {
  /** Documents the LedgerService balanced declaration in this file. */
  balanced(currency: string, lines: readonly { currency: string; signedMinor: number }[]): boolean {
    return (
      !!currency &&
      lines.length >= 2 &&
      lines.every(
        (l) =>
          l.currency === currency && Number.isSafeInteger(l.signedMinor) && l.signedMinor !== 0,
      ) &&
      lines.reduce((total, line) => total + BigInt(line.signedMinor), 0n) === 0n
    );
  }
}
