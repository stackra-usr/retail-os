/**
 * Stackra file contract:
 * Purpose: Extract tax from a tax-inclusive line using half-up rounding and an explicit basis point rate.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the TaxService declaration in this file. */
export class TaxService extends Service {
  /** Documents the TaxService included declaration in this file. */
  included(gross: number, bps: number): number {
    if (!Number.isSafeInteger(gross) || gross < 0 || !Number.isSafeInteger(bps) || bps < 0)
      throw new RangeError("invalid_tax_input");
    const rate = BigInt(bps);
    const denominator = 10_000n + rate;
    return Number((BigInt(gross) * rate + denominator / 2n) / denominator);
  }
}
