/**
 * Stackra file contract:
 * Purpose: Result of classifying a device sequence.
 * Boundary: apply, replay or gap.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the ApplySyncOutput declaration in this file. */
export class ApplySyncOutput extends Schema {
  /** Documents the ApplySyncOutput lastSequence declaration in this file. */
  @Int({ min: 0 })
  lastSequence!: number;

  /** Documents the ApplySyncOutput decision declaration in this file. */
  decision!: string;
}
