/**
 * Stackra file contract:
 * Purpose: Result of accepting an invitation.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Accepted invitation. */
export class AcceptInvitationOutput extends Schema {
  staffId!: string;

  role!: string;
}
