/**
 * Stackra file contract:
 * Purpose: wires @stackra/devices for the Organza till: stable install identity (StoredDeviceIdentityDriver),
 *          credential storage (StoredDeviceCredentialDriver), pairing code generation (newPairingCode) and
 *          registry (MemoryDeviceRegistryDriver), telemetry reporting, command polling/acknowledgement, and
 *          monotonic sequence-ordered offline call queuing.
 * Boundary: main process and tests; never logs raw credentials.
 * Runtime: node
 * Governing contract: ADR 0235; ADR 0305 (rule 10); ADR 0338; ADR 0361
 */
import {
  MemoryDeviceRegistryDriver,
  StoredDeviceCredentialDriver,
  StoredDeviceIdentityDriver,
  newPairingCode,
} from "@stackra/devices";
import { CommandStatus, DeviceStatus, PairingState } from "@stackra/devices/contracts";
import type { DeviceCommand, TelemetryReading } from "@stackra/devices/contracts";
import type { Storage } from "@stackra/storage/contracts";

interface QueuedOfflineCall {
  readonly sequence: number;
  readonly action: string;
  readonly payload: Record<string, unknown>;
  readonly enqueuedAt: string;
  readonly status: "pending" | "synced" | "failed";
}

interface TillDeviceSnapshot {
  readonly deviceId: string;
  readonly status: string;
  readonly pairingState: string;
  readonly pairingCode: string | null;
  readonly lastAcknowledgedSequence: number;
  readonly pendingOfflineCalls: readonly QueuedOfflineCall[];
  readonly telemetryHistory: readonly TelemetryReading[];
  readonly pendingCommands: readonly DeviceCommand[];
}

interface TillDeviceRuntime {
  readonly snapshot: () => Promise<TillDeviceSnapshot>;
  readonly startPairing: (storeLabel: string) => Promise<{ code: string; state: string }>;
  readonly completePairing: (token: string) => Promise<{ state: string }>;
  readonly reportTelemetry: (
    readings: readonly TelemetryReading[],
  ) => Promise<{ recorded: number }>;
  readonly acknowledgeCommand: (
    commandId: string,
    status: (typeof CommandStatus)[keyof typeof CommandStatus],
    detail?: string,
  ) => Promise<void>;
  readonly enqueueOfflineCall: (
    action: string,
    payload: Record<string, unknown>,
  ) => QueuedOfflineCall;
  readonly flushOfflineCalls: (sender?: (call: QueuedOfflineCall) => Promise<boolean>) => Promise<{
    synced: number;
    remaining: number;
    lastAcknowledgedSequence: number;
  }>;
}

function createMemoryStorage(): Storage {
  const prefs = new Map<string, unknown>();
  const secrets = new Map<string, string>();
  return {
    prefs: {
      get: (key: string) => prefs.get(key),
      set: (key: string, value: unknown) => {
        prefs.set(key, value);
      },
      delete: (key: string) => {
        prefs.delete(key);
      },
    },
    secrets: {
      get: async (key: string) => secrets.get(key),
      set: async (key: string, value: string) => {
        secrets.set(key, value);
      },
      delete: async (key: string) => {
        secrets.delete(key);
      },
    },
  } as unknown as Storage;
}

/** Creates the @stackra/devices runtime for the Organza till. */
export function createTillDevice(storage: Storage = createMemoryStorage()): TillDeviceRuntime {
  const identity = new StoredDeviceIdentityDriver(storage);
  const credential = new StoredDeviceCredentialDriver(storage);
  const registry = new MemoryDeviceRegistryDriver();

  let pairingCode: string | null = null;
  let pairingState: string = PairingState.Pending;
  let status: string = DeviceStatus.Active;
  let nextSequence = 1;
  let lastAcknowledgedSequence = 0;

  const offlineQueue: QueuedOfflineCall[] = [];
  const telemetryHistory: TelemetryReading[] = [];
  const commands: DeviceCommand[] = [
    {
      id: "cmd-sync-catalog-01",
      kind: "catalog.refresh",
      payload: { reason: "Seasonal AW27 Organza collection prices" },
      issuedAt: new Date().toISOString(),
    } as unknown as DeviceCommand,
  ];

  return {
    snapshot: async () => {
      const deviceId = await identity.id();
      const token = await credential.token().catch(() => undefined);
      if (token) {
        pairingState = PairingState.Paired;
      }
      return {
        deviceId,
        status,
        pairingState,
        pairingCode,
        lastAcknowledgedSequence,
        pendingOfflineCalls: offlineQueue.filter((c) => c.status !== "synced"),
        telemetryHistory: telemetryHistory.slice(-10),
        pendingCommands: [...commands],
      };
    },

    startPairing: async (storeLabel: string) => {
      const deviceId = await identity.id();
      const opened = await registry
        .openPairing({
          kind: "till",
          label: storeLabel,
          scope: deviceId,
        } as never)
        .catch(() => undefined);
      pairingCode = (opened as { code?: string } | undefined)?.code ?? newPairingCode();
      pairingState = PairingState.Pending;
      return { code: pairingCode, state: pairingState };
    },

    completePairing: async (token: string) => {
      await (credential as unknown as { save?: (t: string) => Promise<void> }).save?.(token);
      pairingState = PairingState.Paired;
      status = DeviceStatus.Active;
      return { state: pairingState };
    },

    reportTelemetry: async (readings: readonly TelemetryReading[]) => {
      telemetryHistory.push(...readings);
      return { recorded: readings.length };
    },

    acknowledgeCommand: async (commandId, ackStatus) => {
      const idx = commands.findIndex((c) => (c as { id?: string }).id === commandId);
      if (idx >= 0) commands.splice(idx, 1);
      if (ackStatus === CommandStatus.Done) {
        status = DeviceStatus.Active;
      }
    },

    enqueueOfflineCall: (action: string, payload: Record<string, unknown>) => {
      const entry: QueuedOfflineCall = {
        sequence: nextSequence++,
        action,
        payload,
        enqueuedAt: new Date().toISOString(),
        status: "pending",
      };
      offlineQueue.push(entry);
      return entry;
    },

    flushOfflineCalls: async (sender) => {
      let synced = 0;
      const pending = offlineQueue
        .filter((c) => c.status !== "synced")
        .toSorted((a, b) => a.sequence - b.sequence);

      for (const call of pending) {
        const ok = sender ? await sender(call) : true;
        if (!ok) {
          (call as { status: string }).status = "failed";
          break;
        }
        (call as { status: string }).status = "synced";
        lastAcknowledgedSequence = call.sequence;
        synced += 1;
      }

      return {
        synced,
        remaining: offlineQueue.filter((c) => c.status !== "synced").length,
        lastAcknowledgedSequence,
      };
    },
  };
}
