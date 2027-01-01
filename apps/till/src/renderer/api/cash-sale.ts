/**
 * Stackra file contract:
 * Purpose: Confirm an online cash sale and preserve its request key across ambiguous retries.
 * Boundary: authenticated transport supplied by the enrolled till, never the offline queue.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
export interface CheckoutSession {
  readonly tenantId: string;
  readonly staffUserId: string;
  readonly storeId: string;
  readonly deviceId: string;
  readonly shiftId: string;
  readonly post: (path: string, body: string, headers: Record<string, string>) => Promise<Response>;
}

interface CashOrder {
  tenderMinor: number;
  lines: { sku: string; quantity: number }[];
  promotionCode: string;
  expectedTotal: number;
}

/** Keep unresolved attempts until the exact request is confirmed or reconciled by an operator. */
export async function confirmCash(session: CheckoutSession, order: CashOrder, storage: Storage) {
  const { storeId, deviceId, shiftId, tenantId, staffUserId } = session;
  const { expectedTotal, ...input } = order;
  if (
    !tenantId ||
    !staffUserId ||
    !storeId ||
    !deviceId ||
    !shiftId ||
    !Number.isSafeInteger(input.tenderMinor) ||
    input.tenderMinor < expectedTotal ||
    !Number.isSafeInteger(expectedTotal) ||
    expectedTotal < 0 ||
    !input.lines.length
  ) {
    throw new Error("Invalid checkout");
  }
  const body = JSON.stringify({ ...input, storeId, deviceId, shiftId });
  const slot = JSON.stringify(["pending-cash", tenantId, deviceId]);
  const fingerprint = JSON.stringify([staffUserId, expectedTotal, body]);
  const previous = storage.getItem(slot);
  const attempt =
    previous === null ? { fingerprint, key: crypto.randomUUID() } : JSON.parse(previous);
  if (attempt.fingerprint !== fingerprint || typeof attempt.key !== "string" || !attempt.key) {
    throw new Error("Reconcile the previous sale first");
  }
  storage.setItem(slot, JSON.stringify(attempt));
  const response = await session.post("/app/sales/finalize", body, {
    "Content-Type": "application/json",
    "Idempotency-Key": attempt.key,
  });
  if (!response.ok) throw new Error("Sale unconfirmed");
  const result = await response.json();
  if (
    typeof result.saleId !== "string" ||
    !result.saleId.trim() ||
    typeof result.receiptNumber !== "string" ||
    !result.receiptNumber.trim() ||
    result.totalMinor !== expectedTotal ||
    result.changeMinor !== input.tenderMinor - expectedTotal
  ) {
    throw new Error("Reconcile sale with POS");
  }
  return {
    saleId: String(result.saleId),
    receiptNumber: String(result.receiptNumber),
    acknowledge() {
      if (storage.getItem(slot) === JSON.stringify(attempt)) storage.removeItem(slot);
    },
  };
}
