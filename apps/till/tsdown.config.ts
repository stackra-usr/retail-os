/**
 * Stackra file contract:
 * Purpose: build config of @retail-os/till — the Electron main process (`src/main.ts`) to dist/main.mjs.
 *          `electron` is provided by the runtime, so it stays external.
 * Boundary: build configuration only.
 * Runtime: node
 * Governing contract: ADR 0295
 */
import { library } from "@stackra/tsdown-config";

export default library({ main: "src/main.ts" }, { external: ["electron"] });
