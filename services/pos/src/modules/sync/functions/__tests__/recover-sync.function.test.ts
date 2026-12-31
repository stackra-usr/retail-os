/**
 * Stackra file contract:
 * Purpose: Prove duplicate, stale stock and disconnected-device recovery decisions.
 * Boundary: sequence facts only.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { recoverSync } from "#modules/sync/functions/recover-sync.function";
import { SyncService } from "#modules/sync/services/sync.service";

const sync = new SyncService();

describe("device sync recovery", () => {
  it("applies the next sequence when stock is fresh", () => {
    expect(recoverSync(sync, 3, 4, false, true)).toBe("apply");
  });

  it("replays a duplicate with the same fingerprint and refuses a gap", () => {
    expect(recoverSync(sync, 3, 3, true, true)).toBe("replay");
    expect(recoverSync(sync, 3, 3, false, true)).toBe("gap");
    expect(recoverSync(sync, 3, 5, true, true)).toBe("gap");
  });

  it("holds a disconnected device event when stock is stale", () => {
    expect(recoverSync(sync, 3, 4, false, false)).toBe("stale_stock");
  });
});
