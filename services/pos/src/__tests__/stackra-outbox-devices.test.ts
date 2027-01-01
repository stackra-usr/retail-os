/**
 * Stackra file contract:
 * Purpose: Verify transactional outbox and device sequence wiring onto @stackra/outbox and @stackra/devices.
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { MemoryDeviceSequenceStoreDriver } from "@stackra/actions";
import { mintPublicId } from "@stackra/contracts";
import { DEVICE_HUB_PATHS, MemoryDeviceRegistryDriver, PAIRING_CODE_ALPHABET } from "@stackra/devices";
import { MemoryOutboxDriver } from "@stackra/outbox";
import { MessageKind } from "@stackra/outbox/contracts";
import { SyncService } from "#modules/sync/services/sync.service";

describe("POS outbox and device sync via @stackra/outbox + @stackra/devices", () => {
  it("writes and claims a sale.completed outbox message through OutboxDriver", async () => {
    const outbox = new MemoryOutboxDriver();
    const now = new Date("2027-01-01T00:00:00.000Z");
    const id = mintPublicId("evt", now.getTime());

    await outbox.write([
      {
        id,
        kind: MessageKind.Event,
        type: "pos.sale.completed.v1",
        data: { saleId: "sal_01", storeId: "sto_01", totalMinor: 11_400 },
        meta: { correlationId: "req-1" },
        occurredAt: now,
        attempts: 0,
        availableAt: now,
      },
    ]);

    const claimed = await outbox.claim(now, 10);
    expect(claimed).toHaveLength(1);
    const loaded = await outbox.load(id);
    expect(loaded?.type).toBe("pos.sale.completed.v1");
  });

  it("settles sequential device operations and detects replays/gaps via DeviceSequenceStore", async () => {
    const store = new MemoryDeviceSequenceStoreDriver();
    const sync = new SyncService();
    const at = new Date("2027-01-01T00:00:00.000Z");

    const before = await store.last("dev_till_1");
    expect(sync.classify(before?.sequence ?? 0, 1)).toBe("apply");
    await store.settle("dev_till_1", 1, at, undefined);

    const after = await store.last("dev_till_1");
    expect(after?.sequence).toBe(1);
    expect(sync.classify(after?.sequence ?? 0, 1)).toBe("check_replay");
    expect(sync.classify(after?.sequence ?? 0, 3)).toBe("gap");
  });

  it("exposes @stackra/devices hub paths, pairing alphabet, and registry driver", () => {
    expect(PAIRING_CODE_ALPHABET.length).toBeGreaterThan(20);
    expect(DEVICE_HUB_PATHS).toBeDefined();
    expect(new MemoryDeviceRegistryDriver()).toBeDefined();
  });
});
