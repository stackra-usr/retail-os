/**
 * Stackra file contract:
 * Purpose: unit tests for @retail-os/till Electron window hardening options.
 * Boundary: unit test only.
 * Runtime: node
 * Governing contract: ADR 0251; ADR 0182
 */
import { describe, expect, it } from "vitest";

import { windowOptions } from "#src/window-options";

describe("windowOptions", () => {
  it("enforces Electron renderer hardening and Organza Till title", () => {
    const opts = windowOptions("/tmp/preload.cjs");
    expect(opts.title).toBe("Organza Till");
    expect(opts.webPreferences?.contextIsolation).toBe(true);
    expect(opts.webPreferences?.sandbox).toBe(true);
    expect(opts.webPreferences?.nodeIntegration).toBe(false);
    expect(opts.webPreferences?.webSecurity).toBe(true);
    expect(opts.webPreferences?.webviewTag).toBe(false);
    expect(opts.webPreferences?.preload).toBe("/tmp/preload.cjs");
  });
});
