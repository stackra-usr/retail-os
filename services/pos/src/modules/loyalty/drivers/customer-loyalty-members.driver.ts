/**
 * Stackra file contract:
 * Purpose: Satisfy @stackra/loyalty-kit's LoyaltyMembers port using POS customer records.
 * Boundary: host driver for loyalty_kit.LoyaltyMembers; resolves membership from CustomerRecordService.
 * Runtime: node
 * Governing contract: ADR 0263, ADR 0294
 */
import { Driver } from "@stackra/container";
import { LoyaltyMembers, type MemberId } from "@stackra/loyalty-kit/contracts";
import type { CustomerRecordService } from "#modules/customers/services/customer-record.service";

/** Resolves loyalty membership against POS customer records. */
export class CustomerLoyaltyMembersDriver extends Driver(LoyaltyMembers) {
  constructor(private readonly customers: CustomerRecordService) {
    super();
  }

  /** Return true when the principal id matches an existing POS customer. */
  async isMember(principalId: MemberId): Promise<boolean> {
    const customer = await this.customers.findOne({ id: principalId as never });
    return customer !== null;
  }
}
