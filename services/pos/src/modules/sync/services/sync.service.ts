/**
 * Stackra file contract:
 * Purpose: Detect gaps in a single enrolled device's sequence before applying queued sales.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the SyncService declaration in this file. */
export class SyncService extends Service {
  /** Documents the SyncService classify declaration in this file. */
  classify(last: number, incoming: number): "gap" | "check_replay" | "apply" {
    if (!Number.isSafeInteger(last) || last < 0 || !Number.isSafeInteger(incoming) || incoming < 1)
      throw new RangeError("invalid_sequence");
    if (incoming <= last) return "check_replay";
    return incoming === last + 1 ? "apply" : "gap";
  }
}
