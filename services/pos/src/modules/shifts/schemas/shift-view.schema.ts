/**
 * Stackra file contract:
 * Purpose: One shift as lists read it.
 * Boundary: ids, money and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One shift row. */
export class ShiftView extends Schema {
  /** Documents the ShiftView floatMinor declaration in this file. */
  @Int({ min: 0 })
  floatMinor!: number;

  /** Documents the ShiftView expectedMinor declaration in this file. */
  @Int({ min: 0 })
  expectedMinor!: number;

  /** Documents the ShiftView shiftId declaration in this file. */
  shiftId!: string;

  /** Documents the ShiftView deviceId declaration in this file. */
  deviceId!: string;

  /** Documents the ShiftView state declaration in this file. */
  state!: string;
}
