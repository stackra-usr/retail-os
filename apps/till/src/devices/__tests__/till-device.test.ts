/**
 * Stackra file contract:
 * Purpose: unit tests for @stackra/devices identity, pairing, telemetry, command acks and offline call ordering.
 * Boundary: unit test only.
 * Runtime: node
 * Governing contract: ADR 0235; ADR 0338; ADR 0182
 */
import { CommandStatus, PairingState } from "@stackra/devices/contracts";
import { describe, expect, it } from "vitest";

import { createTillDevice } from "#src/devices/till-device";

describe("till device (@stackra/devices)", () => {
  it("mints a stable deviceId, supports pairing, telemetry, command acks, and monotonic offline call ordering", async () => {
    const dev = createTillDevice();
    const s1 = await dev.snapshot();
    const s2 = await dev.snapshot();
    expect(s1.deviceId).toBe(s2.deviceId);
    expect(s1.deviceId.length).toBeGreaterThan(8);

    const pairing = await dev.startPairing("Organza Riyadh");
    expect(pairing.code.length).toBeGreaterThanOrEqual(6);
    expect(pairing.state).toBe(PairingState.Pending);

    const done = await dev.completePairing("demo-token");
    expect(done.state).toBe(PairingState.Paired);

    const tel = await dev.reportTelemetry([
      { metric: "till.drawer_kicks", value: 3, at: new Date().toISOString() } as never,
    ]);
    expect(tel.recorded).toBe(1);

    const c1 = dev.enqueueOfflineCall("sales/finalize-cash-sale", { orderId: "ORG-1" });
    const c2 = dev.enqueueOfflineCall("sales/finalize-cash-sale", { orderId: "ORG-2" });
    expect(c1.sequence).toBe(1);
    expect(c2.sequence).toBe(2);

    const sentOrder: number[] = [];
    const flush = await dev.flushOfflineCalls(async (call) => {
      sentOrder.push(call.sequence);
      return true;
    });
    expect(sentOrder).toEqual([1, 2]);
    expect(flush.synced).toBe(2);
    expect(flush.remaining).toBe(0);
    expect(flush.lastAcknowledgedSequence).toBe(2);

    const beforeAck = await dev.snapshot();
    const firstCmdId = (beforeAck.pendingCommands[0] as unknown as { id: string }).id;
    await dev.acknowledgeCommand(firstCmdId, CommandStatus.Done);
    const afterAck = await dev.snapshot();
    expect(afterAck.pendingCommands.length).toBe(beforeAck.pendingCommands.length - 1);
  });
});
