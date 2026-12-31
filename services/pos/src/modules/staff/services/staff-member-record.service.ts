/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's staff members.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StaffMember } from "#modules/staff/models/staff-member.model";

/** Staff rows of the running tenant. */
export class StaffMemberRecordService extends CrudService<StaffMember> {
  /** The staff row for a verified user, if any. */
  byUser(userId: PublicId<"usr">): Promise<StaffMember | null> {
    return this.findOne({ userId });
  }
}
