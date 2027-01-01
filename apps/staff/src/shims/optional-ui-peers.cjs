/**
 * Stackra file contract:
 * Purpose: Minimal no-op shim for unused optional native peer dependencies eagerly imported by @stackra/ui/dist/native.mjs.
 * Boundary: build-time Metro fallback only; none of these optional peers (RichTextEditor, DateTimePicker) are used by apps/staff.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 5).
 */
module.exports = {
  DateTimePicker: () => null,
  CoreBridge: {},
  PlaceholderBridge: {},
  RichText: () => null,
  TenTapStartKit: [],
  useBridgeState: () => ({}),
  useEditorBridge: () => ({}),
};
