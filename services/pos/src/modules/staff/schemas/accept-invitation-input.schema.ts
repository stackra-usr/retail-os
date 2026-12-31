/**
 * Stackra file contract:
 * Purpose: Input for accepting an invitation.
 * Boundary: token plus verified recipient facts from the session.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Accept one invitation. */
export class AcceptInvitationInput extends Schema {
  @Str({ max: 200 })
  email!: string;

  @Str({ max: 200 })
  issuer!: string;

  @Str({ max: 200 })
  subject!: string;

  token!: string;
}
