/**
 * Stackra file contract:
 * Purpose: test config of @retail-os/till — the React (jsdom) vitest preset so main, hardware, device and
 *          renderer unit tests all run under `pnpm test`.
 * Boundary: test configuration only.
 * Runtime: node
 * Governing contract: ADR 0182
 */
import { stackraVitestReact } from "@stackra/vitest-config/preset-react";
import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.ts";

export default mergeConfig(
  stackraVitestReact,
  defineConfig({
    plugins: (viteConfig.plugins ?? []).slice(0, 1),
    test: {
      include: ["src/**/__tests__/**/*.test.{ts,tsx}"],
      exclude: ["**/*.{int,contract,e2e,load}.test.{ts,tsx}"],
      server: {
        deps: {
          inline: [/.*/],
        },
      },
    },
  }),
);
