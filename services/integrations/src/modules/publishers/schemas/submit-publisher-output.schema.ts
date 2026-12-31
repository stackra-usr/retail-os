/**
 * Stackra file contract:
 * Purpose: Result of submitting a publisher.
 * Boundary: ids and review flags.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Submitted publisher. */
export class SubmitPublisherOutput extends Schema {
  publisherId!: string;

  verified = false;
}
