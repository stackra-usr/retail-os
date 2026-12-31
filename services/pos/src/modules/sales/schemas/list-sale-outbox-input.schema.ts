/**
 * Stackra file contract:
 * Purpose: Input for listing committed sale outbox events at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List sale outbox events for one store. */
export class ListSaleOutboxInput extends Schema {
  /** Store whose committed sale events are listed. */
  storeId!: PublicId<"sto">;
}
