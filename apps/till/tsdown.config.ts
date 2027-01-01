/**
 * Stackra file contract:
 * Purpose: build config of @retail-os/till — Electron main process (ESM) and sandboxed preload script (CJS).
 * Boundary: build configuration only; `electron` is provided by the runtime and stays external.
 * Runtime: node
 * Governing contract: ADR 0295
 */
import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: { main: "src/main.ts" },
    format: ["esm"],
    outDir: "dist",
    clean: false,
    external: ["electron"],
    platform: "node",
    dts: false,
  },
  {
    entry: { preload: "src/preload.ts" },
    format: ["cjs"],
    outDir: "dist",
    clean: false,
    external: ["electron"],
    platform: "node",
    dts: false,
  },
]);
