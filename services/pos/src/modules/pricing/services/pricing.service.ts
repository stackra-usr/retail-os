/**
 * Stackra file contract:
 * Purpose: Apply an eligible fixed discount in minor units.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the PricingService declaration in this file. */
export class PricingService extends Service {
  /** Documents the PricingService discounted declaration in this file. */
  discounted(amount: number, discount: number): number {
    if (
      !Number.isSafeInteger(amount) ||
      !Number.isSafeInteger(discount) ||
      discount < 0 ||
      discount > amount
    )
      throw new RangeError("invalid_discount");
    return amount - discount;
  }
}
