/**
 * Stackra file contract:
 * Purpose: Personal data held on a staff member.
 * Boundary: declaration only.
 * Runtime: isomorphic
 * Governing contract: ADR 0189
 */
import { PersonalData } from "@stackra/privacy";
import { ErasureMethod } from "@stackra/privacy/contracts";
import { StaffMember } from "#modules/staff/models/staff-member.model";

/** Staff email is shredded on erasure; the row stays for grant history until retention. */
export class StaffMemberPersonalData extends PersonalData({
  model: () => StaffMember,
  subject: "userId",
  fields: { email: ErasureMethod.Delete, subject: ErasureMethod.Delete },
}) {}
