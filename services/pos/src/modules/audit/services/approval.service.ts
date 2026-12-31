/**
 * Stackra file contract:
 * Purpose: Require independent approval for a sensitive exception.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ApprovalService declaration in this file. */
export class ApprovalService extends Service {
  /** Documents the ApprovalService canApprove declaration in this file. */
  canApprove(requester: string, reviewer: string, authorized: boolean, freshMfa: boolean): boolean {
    return (
      !!requester &&
      !!reviewer &&
      reviewer !== requester &&
      authorized === true &&
      freshMfa === true
    );
  }
}
