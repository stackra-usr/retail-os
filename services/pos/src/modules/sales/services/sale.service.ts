/**
 * Stackra file contract:
 * Purpose: Determine the next step after looking up a tenant-scoped sale key.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the SaleService declaration in this file. */
export class SaleService extends Service {
  /** Documents the SaleService onRetry declaration in this file. */
  onRetry(
    fingerprint: string,
    previous?: { fingerprint: string; receiptId: string },
  ): "create" | "replay" {
    if (!fingerprint) throw new Error("missing_fingerprint");
    if (!previous) return "create";
    if (previous.fingerprint !== fingerprint) throw new Error("sale_conflict");
    return "replay";
  }
}
