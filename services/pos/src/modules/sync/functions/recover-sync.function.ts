/**
 * Stackra file contract:
 * Purpose: Recover a device sync after duplicates, stale stock or a disconnect gap.
 * Boundary: sequence and stock facts only. No persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { SyncService } from "#modules/sync/services/sync.service";

/** Decide how to recover one queued device event. */
export function recoverSync(
  sync: SyncService,
  last: number,
  incoming: number,
  fingerprintMatch: boolean,
  stockFresh: boolean,
): "apply" | "replay" | "gap" | "stale_stock" {
  const classified = sync.classify(last, incoming);
  if (classified === "gap") return "gap";
  if (classified === "check_replay") return fingerprintMatch ? "replay" : "gap";
  if (!stockFresh) return "stale_stock";
  return "apply";
}
