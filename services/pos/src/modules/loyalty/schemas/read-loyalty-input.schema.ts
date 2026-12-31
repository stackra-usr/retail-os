/**
 * Stackra file contract:
 * Purpose: Input for reading a customer's loyalty balance.
 * Boundary: customer id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Read one loyalty balance. */
export class ReadLoyaltyInput extends Schema {
  /** Customer whose points are read. */
  customerId!: PublicId<"cus">;
}
