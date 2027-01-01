/**
 * Stackra file contract:
 * Purpose: Persist a finalized cash sale and its request fingerprint.
 * Boundary: tenant-owned sale. Replay uses request key and fingerprint.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";
import { SaleState } from "#modules/sales/enums/sale-state.enum";

/** One cash sale. */
@Index(["requestKey"], { unique: true })
@Index(["shiftId"])
export class Sale extends Model.with(HasPublicId("sal"), BelongsToTenant, Timestamps) {
  /** Caller request key. */
  @Str({ max: 80 })
  requestKey!: string;

  /** Canonical payload fingerprint. */
  @Str({ max: 64 })
  fingerprint!: string;

  /** Tax-inclusive total in minor units. */
  @Int({ min: 0 })
  totalMinor = 0;

  /** Included tax in minor units. */
  @Int({ min: 0 })
  taxMinor = 0;

  /** Promotion code applied to the sale, or empty. */
  @Str({ max: 32 })
  promotionCode = "";

  /** Promotion discount in minor units. */
  @Int({ min: 0 })
  discountMinor = 0;

  /** Store of the sale. */
  storeId!: PublicId<"sto">;

  /** Shift that took the payment. */
  shiftId!: PublicId<"shf">;

  /** Device that finalized the sale. */
  deviceId!: PublicId<"dev">;

  /** Cashier who finalized the sale. */
  cashierUserId!: PublicId<"usr">;

  /** Issued receipt id. */
  receiptId = "";

  /** Customer attached to the sale, or empty. */
  customerId = "";

  /** Lifecycle state governed by SaleStateMachine. */
  state: SaleState = SaleState.Finalized;
}
