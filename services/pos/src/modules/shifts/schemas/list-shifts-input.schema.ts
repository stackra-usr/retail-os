/**
 * Stackra file contract:
 * Purpose: Input for listing shifts at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List shifts for one store. */
export class ListShiftsInput extends Schema {
  /** Documents the ListShiftsInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
