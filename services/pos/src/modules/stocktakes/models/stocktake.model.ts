/**
 * Stackra file contract:
 * Purpose: Persist a stocktake header for one store.
 * Boundary: tenant-owned count. Posting refuses stale versions.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";

/** Documents the Stocktake declaration in this file. */
@Index(["storeId", "state"])
export class Stocktake extends Model.with(HasPublicId("stt"), BelongsToTenant, Timestamps) {
  /** Store being counted. */
  storeId!: PublicId<"sto">;

  /** `open` or `posted`. */
  state = "open";
}
