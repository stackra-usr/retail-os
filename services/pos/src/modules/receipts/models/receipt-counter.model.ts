/**
 * Stackra file contract:
 * Purpose: Persist the next receipt sequence for the current tenant.
 * Boundary: tenant-owned counter. Locked when a receipt is issued.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int } from "@stackra/validation";

/** Receipt sequence counter. */
@Index(["tenantId"], { unique: true })
export class ReceiptCounter extends Model.with(HasPublicId("rct"), BelongsToTenant, Timestamps) {
  /** Last issued sequence. */
  @Int({ min: 0 })
  lastSequence = 0;
}
