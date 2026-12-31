/**
 * Stackra file contract:
 * Purpose: Prove the till window keeps the renderer isolated from Node.
 * Boundary: options object only. No Electron process.
 * Runtime: node (vitest)
 * Governing contract: ADR 0251
 */
import { describe, expect, it } from "vitest";
import { windowOptions } from "#src/window-options";

describe("till window options", () => {
  it("keeps context isolation and the sandbox on", () => {
    const options = windowOptions();
    expect(options.webPreferences?.contextIsolation).toBe(true);
    expect(options.webPreferences?.nodeIntegration).toBe(false);
    expect(options.webPreferences?.sandbox).toBe(true);
  });
});
