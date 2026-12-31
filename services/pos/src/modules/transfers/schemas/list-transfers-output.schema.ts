/**
 * Stackra file contract:
 * Purpose: Transfer list for one store.
 * Boundary: transfers that touch the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { TransferView } from "#modules/transfers/schemas/transfer-view.schema";

/** Transfers that touch one store. */
export class ListTransfersOutput extends Schema {
  /** Transfers of the store. */
  transfers!: TransferView[];
}
