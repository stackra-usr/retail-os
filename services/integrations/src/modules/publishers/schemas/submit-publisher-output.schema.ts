/**
 * Stackra file contract:
 * Purpose: Result of submitting a publisher.
 * Boundary: ids and review flags.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the SubmitPublisherOutput declaration in this file. */
export class SubmitPublisherOutput extends Schema {
  /** Documents the SubmitPublisherOutput publisherId declaration in this file. */
  publisherId!: string;

  /** Documents the SubmitPublisherOutput verified declaration in this file. */
  verified = false;
}
