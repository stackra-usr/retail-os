/**
 * Stackra file contract:
 * Purpose: Metro config of @retail-os/staff: Expo's defaults, the `#src/*` alias mapped to `src/` (Metro cannot follow
 *          the `imports` fallbacks tsc uses), optional-peer shim for unused @stackra/ui/native peers, and Uniwind's CSS.
 * Boundary: build configuration only; a tool config gen will write into `.stackra/` (ADR 0295 decision 5, STA-339).
 * Runtime: node
 * Governing contract: ADR 0295 (decision 5); ADR 0233 (the `#` aliases).
 */
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);

const UNUSED_OPTIONAL_UI_PEERS = new Set([
  "@expo/ui/community/datetime-picker",
  "@10play/tentap-editor",
]);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (UNUSED_OPTIONAL_UI_PEERS.has(moduleName)) {
    return {
      filePath: path.join(__dirname, "src/shims/optional-ui-peers.cjs"),
      type: "sourceFile",
    };
  }
  return context.resolveRequest(
    context,
    moduleName.startsWith("#src/") ? path.join(__dirname, "src", moduleName.slice(5)) : moduleName,
    platform,
  );
};

module.exports = withUniwindConfig(config, {
  cssEntryFile: "./src/styles/global.css",
  dtsFile: "./uniwind-types.d.ts",
});
