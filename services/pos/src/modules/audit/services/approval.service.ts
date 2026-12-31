/**
 * Stackra file contract:
 * Purpose: Require independent approval for a sensitive exception.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class ApprovalService extends Service {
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
