/**
 * Stackra file contract:
 * Purpose: Electron main-process IPC bridge dispatcher for @retail-os/till, wiring @stackra/peripherals/desktop's
 *          PrintReceiptBridge & PrintLabelBridge, @stackra/platform/desktop's SetKioskModeBridge &
 *          ShowSecondScreenBridge, plus Bridge-subclassed handlers for CashDrawer, Scale, CustomerDisplay,
 *          CardTerminal, BarcodeScanner simulation and @stackra/devices.
 * Boundary: main process only; renderer invokes channels exclusively via preload window.stackra.invoke.
 * Runtime: node
 * Governing contract: ADR 0251; ADR 0253; ADR 0305 (rule 10); ADR 0339; ADR 0377; ADR 0449
 */
import type { CommandStatus, TelemetryReading } from "@stackra/devices/contracts";
import type {
  CustomerDisplayView,
  Label,
  Receipt,
  TerminalPairing,
} from "@stackra/peripherals/contracts";
import { PrintLabelBridge, PrintReceiptBridge } from "@stackra/peripherals/desktop";
import { PlatformCapability } from "@stackra/platform";
import {
  Bridge,
  ElectronKioskModeDriver,
  ElectronSecondScreenDriver,
  SetKioskModeBridge,
  ShowSecondScreenBridge,
} from "@stackra/platform/desktop";

import type { createTillDevice } from "#src/devices/till-device";
import type { createTillPeripherals } from "#src/hardware/till-peripherals";

type TillPeripheralsKit = ReturnType<typeof createTillPeripherals>;
type TillDeviceRuntime = ReturnType<typeof createTillDevice>;

type BridgeEnvelope<T = unknown> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: { readonly code: string; readonly message: string } };

class OpenCashDrawerBridge extends Bridge({
  key: "drawer.open",
  capability: PlatformCapability.Print,
}) {
  private readonly kit: TillPeripheralsKit;

  constructor(kit: TillPeripheralsKit) {
    super();
    this.kit = kit;
  }

  async handle(): Promise<{ opened: boolean }> {
    const res = await this.kit.cashDrawer.open();
    if (!res.ok) throw new Error(`Cash drawer unavailable (${res.error.code})`);
    return { opened: true };
  }
}

class ReadScaleBridge extends Bridge({
  key: "scale.read",
  capability: PlatformCapability.Print,
}) {
  private readonly kit: TillPeripheralsKit;

  constructor(kit: TillPeripheralsKit) {
    super();
    this.kit = kit;
  }

  async handle(): Promise<{ grams: number; stable: boolean }> {
    const res = await this.kit.scale.read();
    if (!res.ok) throw new Error(`Scale unavailable (${res.error.code})`);
    return res.data as unknown as { grams: number; stable: boolean };
  }
}

class ShowCustomerDisplayBridge extends Bridge({
  key: "display.show",
  capability: PlatformCapability.Window,
}) {
  private readonly kit: TillPeripheralsKit;

  constructor(kit: TillPeripheralsKit) {
    super();
    this.kit = kit;
  }

  async handle(view: CustomerDisplayView): Promise<{ shown: boolean }> {
    const res = await this.kit.customerDisplay.show(view);
    if (!res.ok) {
      const ext = await this.kit.externalCustomerDisplay.show(view);
      if (!ext.ok) throw new Error(`Customer display unavailable (${res.error.code})`);
    }
    return { shown: true };
  }
}

class ClearCustomerDisplayBridge extends Bridge({
  key: "display.clear",
  capability: PlatformCapability.Window,
}) {
  private readonly kit: TillPeripheralsKit;

  constructor(kit: TillPeripheralsKit) {
    super();
    this.kit = kit;
  }

  async handle(): Promise<{ cleared: boolean }> {
    await this.kit.customerDisplay.clear();
    return { cleared: true };
  }
}

interface TillBridgeDispatcher {
  readonly channels: readonly string[];
  readonly invoke: (channel: string, input?: unknown) => Promise<BridgeEnvelope>;
}

/** Creates the Electron main-process bridge dispatcher for peripherals, platform and devices. */
export function createTillBridgeDispatcher(deps: {
  readonly kit: TillPeripheralsKit;
  readonly device: TillDeviceRuntime;
}): TillBridgeDispatcher {
  const { kit, device } = deps;

  const printReceipt = new PrintReceiptBridge(kit.receiptPrinter);
  const printLabel = new PrintLabelBridge(kit.labelPrinter);
  const openDrawer = new OpenCashDrawerBridge(kit);
  const readScale = new ReadScaleBridge(kit);
  const showDisplay = new ShowCustomerDisplayBridge(kit);
  const clearDisplay = new ClearCustomerDisplayBridge(kit);

  const kioskDriver = new ElectronKioskModeDriver();
  const secondScreenDriver = new ElectronSecondScreenDriver();
  const setKiosk = new SetKioskModeBridge(kioskDriver);
  const showSecondScreen = new ShowSecondScreenBridge(secondScreenDriver);

  const handlers: Record<string, (input: unknown) => Promise<unknown>> = {
    "peripherals.receipt.print": (input) => printReceipt.handle(input as Receipt),
    "peripherals.label.print": (input) => printLabel.handle(input as Label),
    "peripherals.drawer.open": () => openDrawer.handle(),
    "peripherals.scale.read": () => readScale.handle(),
    "peripherals.display.show": (input) => showDisplay.handle(input as CustomerDisplayView),
    "peripherals.display.clear": () => clearDisplay.handle(),
    "peripherals.terminal.status": async () => {
      const res = await kit.cardTerminal.status();
      if (!res.ok) throw new Error(`Card terminal unavailable (${res.error.code})`);
      return res.data;
    },
    "peripherals.terminal.pair": async (input) => {
      const res = await kit.cardTerminal.pair(input as TerminalPairing);
      if (!res.ok) throw new Error(`Card terminal pairing failed (${res.error.code})`);
      return res.data;
    },
    "peripherals.scanner.simulate": async (input) => {
      const code = (input as { code?: string })?.code ?? "";
      return { emitted: kit.simulateScan(code), code };
    },
    "peripherals.status": () => kit.probeAll(),
    "platform.kiosk.set": (input) =>
      setKiosk.handle({
        active: Boolean(
          (input as { active?: boolean; enabled?: boolean })?.active ??
          (input as { enabled?: boolean })?.enabled,
        ),
      }),
    "platform.secondScreen.show": (input) =>
      showSecondScreen.handle({
        route:
          (input as { route?: string; path?: string })?.route ??
          (input as { path?: string })?.path ??
          "/?view=customer-display",
      }),
    "devices.snapshot": () => device.snapshot(),
    "devices.pair.start": (input) =>
      device.startPairing((input as { storeLabel?: string })?.storeLabel ?? "Organza Flagship"),
    "devices.pair.complete": (input) =>
      device.completePairing((input as { token?: string })?.token ?? "paired-demo-token"),
    "devices.telemetry.report": (input) =>
      device.reportTelemetry((input as { readings?: readonly TelemetryReading[] })?.readings ?? []),
    "devices.command.ack": async (input) => {
      const { commandId, status, detail } = (input ?? {}) as {
        commandId: string;
        status: (typeof CommandStatus)[keyof typeof CommandStatus];
        detail?: string;
      };
      await device.acknowledgeCommand(commandId, status, detail);
      return { acknowledged: commandId };
    },
    "devices.offline.enqueue": async (input) => {
      const { action, payload } = (input ?? {}) as {
        action: string;
        payload: Record<string, unknown>;
      };
      return device.enqueueOfflineCall(action, payload ?? {});
    },
    "devices.offline.flush": () => device.flushOfflineCalls(),
  };

  return {
    channels: Object.keys(handlers),
    invoke: async (channel: string, input?: unknown): Promise<BridgeEnvelope> => {
      const fn = handlers[channel];
      if (!fn) {
        return {
          ok: false,
          error: { code: "unknown_channel", message: `Unknown bridge channel: ${channel}` },
        };
      }
      try {
        const data = await fn(input);
        return { ok: true, data };
      } catch (error) {
        return {
          ok: false,
          error: {
            code: "bridge_error",
            message: error instanceof Error ? error.message : String(error),
          },
        };
      }
    },
  };
}
