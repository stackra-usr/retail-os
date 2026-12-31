/**
 * Stackra file contract:
 * Purpose: Keep the issued receipt number stable across prefix changes.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the ReceiptService declaration in this file. */
export class ReceiptService extends Service {
  /** Documents the ReceiptService number declaration in this file. */
  number(prefix: string, sequence: number, issued?: string): string {
    if (issued) return issued;
    if (!prefix.trim() || !Number.isSafeInteger(sequence) || sequence < 1)
      throw new RangeError("invalid_receipt");
    return prefix + "-" + String(sequence).padStart(6, "0");
  }
}
