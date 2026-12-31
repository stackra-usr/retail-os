/**
 * Stackra file contract:
 * Purpose: Invitation created. The raw token is shown once.
 * Boundary: token is returned once and stored only as a hash.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, ShownOnce } from "@stackra/validation";

/** Created invitation. */
export class InviteStaffOutput extends Schema {
  @ShownOnce
  token!: string;

  invitationId!: string;

  expiresAt!: Date;
}
