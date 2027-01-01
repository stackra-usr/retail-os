/**
 * Stackra file contract:
 * Purpose: hardened Electron preload of @retail-os/till. Exposes a narrow `window.stackra` bridge
 *          (invoke + barcode scan subscription) while keeping Node and Electron APIs out of the renderer.
 * Boundary: preload only; runs with contextIsolation and sandbox enabled.
 * Runtime: node
 * Governing contract: ADR 0251 (decision 3)
 */
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("stackra", {
  invoke: (channel: string, input?: unknown) =>
    ipcRenderer.invoke("stackra:invoke", channel, input),
  onBarcodeScan: (listener: (code: string) => void) => {
    const wrapped = (_event: unknown, code: string) => listener(code);
    ipcRenderer.on("peripherals:barcode-scan", wrapped);
    return () => {
      ipcRenderer.off("peripherals:barcode-scan", wrapped);
    };
  },
});
