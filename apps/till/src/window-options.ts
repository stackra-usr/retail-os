/**
 * Stackra file contract:
 * Purpose: the options every window of @retail-os/till opens with, built on @stackra/platform/desktop's
 *          browserWindowOptions. The renderer gets no Node: context isolation and sandbox stay on; hardware
 *          access goes exclusively through the preload bridge into main.
 * Boundary: main process only.
 * Runtime: node
 * Governing contract: ADR 0251 (decision 3: Electron hardening); ADR 0253; ADR 0295 (decision 8)
 */
import { browserWindowOptions } from "@stackra/platform/desktop";
import type { BrowserWindowConstructorOptions } from "electron";

export function windowOptions(preloadPath?: string): BrowserWindowConstructorOptions {
  const base = browserWindowOptions({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "Organza Till",
    ...(preloadPath !== undefined ? { preload: preloadPath } : {}),
  } as never);

  return {
    ...base,
    title: "Organza Till",
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: "#F7F2EA",
    webPreferences: {
      ...base.webPreferences,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
      ...(preloadPath !== undefined ? { preload: preloadPath } : {}),
    },
  };
}
