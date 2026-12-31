/**
 * Stackra file contract:
 * Purpose: Input for applying one device sequence.
 * Boundary: device and incoming sequence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Apply one sequence. */
export class ApplySyncInput extends Schema {
  /** Documents the ApplySyncInput sequence declaration in this file. */
  @Int({ min: 1 })
  sequence!: number;

  /** Documents the ApplySyncInput deviceId declaration in this file. */
  deviceId!: PublicId<"dev">;
}
