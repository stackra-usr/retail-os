/**
 * Stackra file contract:
 * Purpose: Apply discounts and resolve price lists via @stackra/money and @stackra/pricing.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import { Money } from "@stackra/money";
import {
  resolvePrice,
  type PriceList,
  type PriceQuery,
  type ResolvedPrice,
} from "@stackra/pricing";

/** Pricing and discount arithmetic backed by @stackra/money and @stackra/pricing. */
export class PricingService extends Service {
  /** Subtract an eligible fixed discount in minor units using @stackra/money. */
  discounted(amount: number, discount: number, currency = "EGP"): number {
    if (
      !Number.isSafeInteger(amount) ||
      !Number.isSafeInteger(discount) ||
      discount < 0 ||
      discount > amount
    ) {
      throw new RangeError("invalid_discount");
    }
    return this.applyDiscount(Money.ofMinor(amount, currency), Money.ofMinor(discount, currency))
      .minor;
  }

  /** Subtract a Money discount from a Money amount, rejecting negative or excess discounts. */
  applyDiscount(amount: Money, discount: Money): Money {
    if (discount.minor < 0 || discount.minor > amount.minor) {
      throw new RangeError("invalid_discount");
    }
    return amount.minus(discount);
  }

  /** Resolve an item price from @stackra/pricing PriceLists. */
  resolve(lists: readonly PriceList[], query: PriceQuery): ResolvedPrice | null {
    return resolvePrice(lists, query);
  }

  /** Allocate a Money total proportionally across weights without losing minor units. */
  allocate(total: Money, weights: readonly number[]): readonly Money[] {
    return total.allocate(weights);
  }
}
