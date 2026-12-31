/**
 * Stackra file contract:
 * Purpose: Input for opening a shift with a float.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Open one shift. */
export class OpenShiftInput extends Schema {
  /** Opening float in minor units. */
  @Int({ min: 0 })
  floatMinor!: number;

  /** Store of the shift. */
  storeId!: PublicId<"sto">;

  /** Device working the shift. */
  deviceId!: PublicId<"dev">;
}
