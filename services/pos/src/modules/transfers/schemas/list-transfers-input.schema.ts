/**
 * Stackra file contract:
 * Purpose: Input for listing transfers that touch one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List transfers for one store. */
export class ListTransfersInput extends Schema {
  /** Store that sent or received the units. */
  storeId!: PublicId<"sto">;
}
