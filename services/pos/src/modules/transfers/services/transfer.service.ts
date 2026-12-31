/**
 * Stackra file contract:
 * Purpose: Require both store grants for a stock transfer within an organization.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the TransferService declaration in this file. */
export class TransferService extends Service {
  /** Documents the TransferService canMove declaration in this file. */
  canMove(from: string, to: string, authorizedStores: readonly string[]): boolean {
    return (
      !!from &&
      !!to &&
      from !== to &&
      authorizedStores.includes(from) &&
      authorizedStores.includes(to)
    );
  }
}
