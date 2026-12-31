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
  /** Documents the AcceptInvitationInput email declaration in this file. */
  @Str({ max: 200 })
  email!: string;

  /** Documents the AcceptInvitationInput issuer declaration in this file. */
  @Str({ max: 200 })
  issuer!: string;

  /** Documents the AcceptInvitationInput subject declaration in this file. */
  @Str({ max: 200 })
  subject!: string;

  /** Documents the AcceptInvitationInput token declaration in this file. */
  token!: string;
}
