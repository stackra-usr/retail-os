/**
 * Stackra file contract:
 * Purpose: Checkout settings: currency, tax rate, receipt prefix, variance threshold and jurisdiction.
 * Boundary: business values live here as settings, never as sale-path literals.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** One store currency and tax policy for the first cash checkout. */
export class CheckoutOptions extends Schema {
  /** ISO currency for the first store. */
  @Str({ max: 3 })
  currency = "AED";

  /** Inclusive tax rate in basis points. */
  @Int({
    min: 0,
    max: 10_000,
  })
  taxBps = 500;

  /** Receipt number prefix. */
  @Str({ max: 8 })
  receiptPrefix = "RCP";

  /** Absolute drawer variance that requires a second approver, in minor units. */
  @Int({ min: 0 })
  varianceThreshold = 50;

  /** Launch jurisdiction whose inclusive half-up rounding this service uses. */
  @Str({ max: 8 })
  jurisdiction = "AE";

  /** Minor units of sale total that earn one loyalty point. */
  @Int({ min: 1 })
  loyaltyMinorPerPoint = 100;
}
