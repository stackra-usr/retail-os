/**
 * Stackra file contract:
 * Purpose: Personal data held on a bootstrap record.
 * Boundary: declaration only.
 * Runtime: isomorphic
 * Governing contract: ADR 0189
 */
import { PersonalData } from "@stackra/privacy";
import { ErasureMethod } from "@stackra/privacy/contracts";
import { BootstrapRecord } from "#modules/audit/models/bootstrap-record.model";

/** Bootstrap evidence keeps the owner email until retention, then anonymises it. */
export class BootstrapRecordPersonalData extends PersonalData({
  model: () => BootstrapRecord,
  subject: "ownerUserId",
  fields: { ownerEmail: ErasureMethod.Delete, subject: ErasureMethod.Delete },
}) {}
