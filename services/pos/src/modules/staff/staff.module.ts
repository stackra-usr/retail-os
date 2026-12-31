/**
 * Stackra file contract:
 * Purpose: Staff module exports.
 * Boundary: persistence and invitation lifecycle.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { InvitationLifecycleService } from "#modules/staff/services/invitation-lifecycle.service";
import { InvitationRecordService } from "#modules/staff/services/invitation-record.service";
import { InvitationService } from "#modules/staff/services/invitation.service";
import { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Documents the StaffModule declaration in this file. */
export class StaffModule extends Module({
  exports: [
    StaffMemberRecordService,
    InvitationRecordService,
    InvitationLifecycleService,
    InvitationService,
  ],
}) {}
