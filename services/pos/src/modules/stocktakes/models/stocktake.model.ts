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
import { StocktakeState } from "#modules/stocktakes/enums/stocktake-state.enum";

/** Store stocktake header. */
@Index(["storeId", "state"])
export class Stocktake extends Model.with(HasPublicId("stt"), BelongsToTenant, Timestamps) {
  /** Store being counted. */
  storeId!: PublicId<"sto">;

  /** Lifecycle state governed by StocktakeStateMachine. */
  state: StocktakeState = StocktakeState.Open;
}
