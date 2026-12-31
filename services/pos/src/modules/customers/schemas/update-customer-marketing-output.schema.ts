/**
 * Stackra file contract:
 * Purpose: Result of updating customer marketing consent.
 * Boundary: ids and consent only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Updated customer consent. */
export class UpdateCustomerMarketingOutput extends Schema {
  /** Customer whose consent changed. */
  customerId!: string;

  /** Stored consent value. */
  marketing!: string;
}
