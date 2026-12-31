/**
 * Stackra file contract:
 * Purpose: Canonical fingerprint of a cash sale request.
 * Boundary: hash only. Identical retries must produce the same digest.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";

/** Fingerprint a cash sale payload. */
export function saleFingerprint(input: {
  storeId: string;
  shiftId: string;
  deviceId: string;
  lines: readonly { sku: string; quantity: number }[];
  tenderMinor: number;
  promotionCode?: string | undefined;
  customerId?: string | undefined;
}): string {
  const lines = [...input.lines]
    .map((line) => ({ sku: line.sku, quantity: line.quantity }))
    .toSorted((a, b) => a.sku.localeCompare(b.sku));
  return sha256Hex(
    JSON.stringify({
      storeId: input.storeId,
      shiftId: input.shiftId,
      deviceId: input.deviceId,
      lines,
      tenderMinor: input.tenderMinor,
      promotionCode: input.promotionCode ?? "",
      customerId: input.customerId ?? "",
    }),
  );
}
