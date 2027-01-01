/**
 * Stackra file contract:
 * Purpose: Electron main process of @retail-os/till — initializes @stackra/peripherals (all 7 POS ports) and
 *          @stackra/devices, registers Stackra IPC bridges on `stackra:invoke`, forwards BarcodeScanner events
 *          to the renderer, and opens the hardened Organza Till window.
 * Boundary: window lifecycle and hardware bridges only; renderer never touches Node or hardware directly.
 * Runtime: node
 * Governing contract: ADR 0251; ADR 0253; ADR 0295 (decisions 7 and 8); ADR 0058
 */
import { fileURLToPath } from "node:url";

import { app, BrowserWindow, ipcMain } from "electron";

import { createTillDevice } from "#src/devices/till-device";
import { createTillBridgeDispatcher } from "#src/hardware/till-bridges";
import { createTillPeripherals } from "#src/hardware/till-peripherals";
import { windowOptions } from "#src/window-options";

let mainWin: BrowserWindow | undefined;

const peripherals = createTillPeripherals();
const device = createTillDevice();
const dispatcher = createTillBridgeDispatcher({
  kit: peripherals,
  device,
});

ipcMain.handle("stackra:invoke", (_event, channel: string, input?: unknown) =>
  dispatcher.invoke(channel, input),
);

peripherals.barcodeScanner.onScan((code) => {
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send("peripherals:barcode-scan", code);
  }
});

async function open(): Promise<void> {
  const preloadPath = fileURLToPath(new URL("./preload.cjs", import.meta.url));
  const iconPath = fileURLToPath(new URL("../assets/app-icon-1024.png", import.meta.url));
  mainWin = new BrowserWindow({
    ...windowOptions(preloadPath),
    icon: iconPath,
  });

  const devUrl = process.env.TILL_RENDERER_URL;
  if (devUrl) {
    await mainWin.loadURL(devUrl);
  } else {
    const rendererHtml = fileURLToPath(new URL("./renderer/index.html", import.meta.url));
    await mainWin.loadFile(rendererHtml);
  }
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) void open();
});
void app.whenReady().then(open);
