/**
 * Stackra file contract:
 * Purpose: Vitest configuration for Organza Staff unit tests.
 * Boundary: Test runner config only.
 * Runtime: node
 * Governing contract: ADR 0294; ADR 0302.
 */
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "#src": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
