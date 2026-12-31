/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's invitations.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Invitation } from "#modules/staff/models/invitation.model";

/** Invitation rows of the running tenant. */
export class InvitationRecordService extends CrudService<Invitation> {
  /** Lock one invitation by token hash for single-use acceptance. */
  lockByTokenHash(tokenHash: string): Promise<Invitation> {
    return this.lock({ tokenHash });
  }
}
