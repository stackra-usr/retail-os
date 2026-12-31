/**
 * Stackra file contract:
 * Purpose: Result of accepting an invitation.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the AcceptInvitationOutput declaration in this file. */
export class AcceptInvitationOutput extends Schema {
  /** Documents the AcceptInvitationOutput staffId declaration in this file. */
  staffId!: string;

  /** Documents the AcceptInvitationOutput role declaration in this file. */
  role!: string;
}
