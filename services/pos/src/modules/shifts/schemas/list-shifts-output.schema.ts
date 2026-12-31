/**
 * Stackra file contract:
 * Purpose: Shift list for one store.
 * Boundary: shifts of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { ShiftView } from "#modules/shifts/schemas/shift-view.schema";

/** Documents the ListShiftsOutput declaration in this file. */
export class ListShiftsOutput extends Schema {
  /** Documents the ListShiftsOutput shifts declaration in this file. */
  shifts!: ShiftView[];
}
