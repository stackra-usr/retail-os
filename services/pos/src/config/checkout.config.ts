/**
 * Stackra file contract:
 * Purpose: Runtime checkout settings for currency, tax, receipts and drawer review.
 * Boundary: public settings only. Prices stay on catalog rows.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Config } from "@stackra/config";
import { CheckoutOptions } from "#modules/checkout/schemas/checkout-options.schema";

/** First-store cash checkout settings. */
export class CheckoutConfig extends Config({ schema: CheckoutOptions }) {}
