/**
 * Stackra file contract:
 * Purpose: renderer-side bridge client for Electron `window.stackra` (with browser fallback using
 *          @stackra/peripherals' ChannelCustomerDisplayDriver & Memory drivers) and POS API caller
 *          targeting https://api.figentra.store/pos (configurable via VITE_POS_API_ORIGIN).
 * Boundary: browser only; never imports Electron or Node modules.
 * Runtime: browser
 * Governing contract: ADR 0251; ADR 0253; ADR 0305 (rule 10)
 */
import {
  ChannelCustomerDisplayDriver,
  MemoryCardTerminalDriver,
  MemoryCashDrawerDriver,
  MemoryLabelPrinterDriver,
  MemoryReceiptPrinterDriver,
  MemoryScaleDriver,
} from "@stackra/peripherals";
import type {
  CustomerDisplayView,
  Label,
  Receipt,
  TerminalPairing,
} from "@stackra/peripherals/contracts";

import { createTillDevice } from "#src/devices/till-device";

declare global {
  interface Window {
    stackra?: {
      readonly invoke: (
        channel: string,
        input?: unknown,
      ) => Promise<{ ok: boolean; data?: unknown; error?: { code: string; message: string } }>;
      readonly onBarcodeScan: (listener: (code: string) => void) => () => void;
    };
  }
}

const apiOrigin =
  (typeof import.meta !== "undefined" &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_POS_API_ORIGIN) ||
  "https://api.figentra.store/pos";

const browserReceiptPrinter = new MemoryReceiptPrinterDriver();
const browserLabelPrinter = new MemoryLabelPrinterDriver();
const browserCashDrawer = new MemoryCashDrawerDriver();
const browserScale = new MemoryScaleDriver();
const browserCustomerDisplay = new ChannelCustomerDisplayDriver();
const browserCardTerminal = new MemoryCardTerminalDriver();
const browserDevice = createTillDevice();
const browserScanListeners = new Set<(code: string) => void>();

function isElectronRuntime(): boolean {
  return typeof window !== "undefined" && typeof window.stackra?.invoke === "function";
}

function subscribeBarcodeScans(listener: (code: string) => void): () => void {
  if (isElectronRuntime() && window.stackra?.onBarcodeScan) {
    return window.stackra.onBarcodeScan(listener);
  }
  browserScanListeners.add(listener);
  return () => {
    browserScanListeners.delete(listener);
  };
}

async function invokeBridge<T = unknown>(
  channel: string,
  input?: unknown,
): Promise<{ ok: true; data: T } | { ok: false; error: { code: string; message: string } }> {
  if (isElectronRuntime() && window.stackra) {
    return (await window.stackra.invoke(channel, input)) as
      | { ok: true; data: T }
      | { ok: false; error: { code: string; message: string } };
  }

  try {
    switch (channel) {
      case "peripherals.receipt.print": {
        const res = await browserReceiptPrinter.print(input as Receipt);
        return res.ok
          ? { ok: true, data: res.data as T }
          : { ok: false, error: { code: res.error.code, message: "Receipt printer unavailable" } };
      }
      case "peripherals.label.print": {
        const res = await browserLabelPrinter.print(input as Label);
        return res.ok
          ? { ok: true, data: res.data as T }
          : { ok: false, error: { code: res.error.code, message: "Label printer unavailable" } };
      }
      case "peripherals.drawer.open": {
        const res = await browserCashDrawer.open();
        return res.ok
          ? { ok: true, data: { opened: true } as T }
          : { ok: false, error: { code: res.error.code, message: "Drawer unavailable" } };
      }
      case "peripherals.scale.read": {
        const res = await browserScale.read();
        return res.ok
          ? { ok: true, data: res.data as T }
          : { ok: false, error: { code: res.error.code, message: "Scale unavailable" } };
      }
      case "peripherals.display.show": {
        await browserCustomerDisplay.show(input as CustomerDisplayView);
        return { ok: true, data: { shown: true } as T };
      }
      case "peripherals.display.clear": {
        await browserCustomerDisplay.clear();
        return { ok: true, data: { cleared: true } as T };
      }
      case "peripherals.terminal.status": {
        const res = await browserCardTerminal.status();
        return res.ok
          ? { ok: true, data: res.data as T }
          : { ok: false, error: { code: res.error.code, message: "Terminal offline" } };
      }
      case "peripherals.terminal.pair": {
        const res = await browserCardTerminal.pair(input as TerminalPairing);
        return res.ok
          ? { ok: true, data: res.data as T }
          : { ok: false, error: { code: res.error.code, message: "Terminal pairing failed" } };
      }
      case "peripherals.scanner.simulate": {
        const code = (input as { code?: string })?.code ?? "";
        for (const fn of browserScanListeners) fn(code);
        return { ok: true, data: { emitted: true, code } as T };
      }
      case "peripherals.status": {
        return {
          ok: true,
          data: {
            receiptPrinter: { ok: true, driver: "memory" },
            labelPrinter: { ok: true, driver: "memory" },
            cashDrawer: { ok: true, driver: "memory" },
            barcodeScanner: { ok: true, driver: "memory" },
            scale: { ok: true, driver: "memory" },
            customerDisplay: { ok: true, driver: "channel" },
            externalCustomerDisplay: {
              ok: false,
              driver: "@stackra/native-customer-display (tablet only)",
            },
            cardTerminal: { ok: true, driver: "memory" },
          } as T,
        };
      }
      case "platform.secondScreen.show": {
        if (typeof window !== "undefined") {
          window.open(
            "?view=customer-display",
            "organza-customer-display",
            "width=1024,height=720",
          );
        }
        return { ok: true, data: { opened: true } as T };
      }
      case "devices.snapshot": {
        return { ok: true, data: (await browserDevice.snapshot()) as T };
      }
      case "devices.pair.start": {
        const label = (input as { storeLabel?: string })?.storeLabel ?? "Organza Flagship";
        return { ok: true, data: (await browserDevice.startPairing(label)) as T };
      }
      case "devices.pair.complete": {
        const token = (input as { token?: string })?.token ?? "paired-demo-token";
        return { ok: true, data: (await browserDevice.completePairing(token)) as T };
      }
      case "devices.telemetry.report": {
        const readings = (input as { readings?: never[] })?.readings ?? [];
        return { ok: true, data: (await browserDevice.reportTelemetry(readings)) as T };
      }
      case "devices.command.ack": {
        const { commandId, status } = (input ?? {}) as { commandId: string; status: never };
        await browserDevice.acknowledgeCommand(commandId, status);
        return { ok: true, data: { acknowledged: commandId } as T };
      }
      case "devices.offline.enqueue": {
        const { action, payload } = (input ?? {}) as {
          action: string;
          payload: Record<string, unknown>;
        };
        return { ok: true, data: browserDevice.enqueueOfflineCall(action, payload ?? {}) as T };
      }
      case "devices.offline.flush": {
        return { ok: true, data: (await browserDevice.flushOfflineCalls()) as T };
      }
      default: {
        return {
          ok: false,
          error: { code: "unknown_channel", message: `Unknown channel ${channel}` },
        };
      }
    }
  } catch (error) {
    return {
      ok: false,
      error: {
        code: "bridge_error",
        message: error instanceof Error ? error.message : String(error),
      },
    };
  }
}

async function callPosAction(
  actionPath: string,
  payload: Record<string, unknown>,
  options: { readonly offline?: boolean } = {},
): Promise<{ readonly synced: boolean; readonly sequence?: number }> {
  if (!options.offline && typeof fetch === "function") {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(`${apiOrigin}/${actionPath}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return { synced: true };
      }
    } catch {
      // Gateway unreachable or offline — fall through to @stackra/devices offline queue
    }
  }

  const queued = await invokeBridge<{ sequence: number }>("devices.offline.enqueue", {
    action: actionPath,
    payload,
  });
  return {
    synced: false,
    ...(queued.ok ? { sequence: queued.data.sequence } : {}),
  };
}

/** Renderer bridge and POS API client. */
export const posClient = {
  apiOrigin,
  isElectronRuntime,
  subscribeBarcodeScans,
  invokeBridge,
  callPosAction,
} as const;
