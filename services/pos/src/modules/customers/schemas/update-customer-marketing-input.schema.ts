/**
 * Stackra file contract:
 * Purpose: Input for updating a customer's marketing consent.
 * Boundary: customer id and consent state. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Update marketing consent. */
export class UpdateCustomerMarketingInput extends Schema {
  /** Consent value: granted, withdrawn or unknown. */
  @Str({ max: 16 })
  marketing!: string;

  /** Customer whose consent changes. */
  customerId!: PublicId<"cus">;
}
