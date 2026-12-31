/**
 * Stackra file contract:
 * Purpose: Require verified publisher ownership for a submission.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the PublisherService declaration in this file. */
export class PublisherService extends Service {
  /** Documents the PublisherService canSubmit declaration in this file. */
  canSubmit(publisher: string, owner: string, verified: boolean, suspended: boolean): boolean {
    return !!publisher && publisher === owner && verified === true && suspended === false;
  }
}
