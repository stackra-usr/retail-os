/**
 * Stackra file contract:
 * Purpose: Read and write loyalty accounts.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { LoyaltyAccount } from "#modules/loyalty/models/loyalty-account.model";

/** Loyalty account rows of the running tenant. */
export class LoyaltyAccountRecordService extends CrudService<LoyaltyAccount> {
  /** Account for a customer. */
  byCustomer(customerId: PublicId<"cus">): Promise<LoyaltyAccount | null> {
    return this.findOne({ customerId });
  }
}
