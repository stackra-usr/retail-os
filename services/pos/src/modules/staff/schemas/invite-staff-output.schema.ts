/**
 * Stackra file contract:
 * Purpose: Invitation created. The raw token is shown once.
 * Boundary: token is returned once and stored only as a hash.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, ShownOnce } from "@stackra/validation";

/** Documents the InviteStaffOutput declaration in this file. */
export class InviteStaffOutput extends Schema {
  /** Documents the InviteStaffOutput token declaration in this file. */
  @ShownOnce
  token!: string;

  /** Documents the InviteStaffOutput invitationId declaration in this file. */
  invitationId!: string;

  /** Documents the InviteStaffOutput expiresAt declaration in this file. */
  expiresAt!: Date;
}
