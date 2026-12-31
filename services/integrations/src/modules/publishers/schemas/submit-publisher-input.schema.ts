/**
 * Stackra file contract:
 * Purpose: Input for submitting a publisher.
 * Boundary: display name only. Owner comes from the call.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Submit one publisher. */
export class SubmitPublisherInput extends Schema {
  @Str({ max: 120 })
  name!: string;
}
