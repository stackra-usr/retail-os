/**
 * Stackra file contract:
 * Purpose: Personal data held on an invitation.
 * Boundary: declaration only. The inviting owner's user id is not stored; recipient email is the personal field.
 * Runtime: isomorphic
 * Governing contract: ADR 0189
 */
import { PersonalData } from "@stackra/privacy";
import { ErasureMethod } from "@stackra/privacy/contracts";
import { Invitation } from "#modules/staff/models/invitation.model";

/** Invitation recipient email is deleted with the invitation row. */
export class InvitationPersonalData extends PersonalData({
  model: () => Invitation,
  subject: "id",
  fields: { recipient: ErasureMethod.Delete },
}) {}
