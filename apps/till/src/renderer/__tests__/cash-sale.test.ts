/**
 * Stackra file contract:
 * Purpose: Verify the online cash confirmation boundary and uncertain request recovery.
 * Boundary: simulated authenticated POS transport.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { beforeEach, expect, it, vi } from "vitest";
import { confirmCash, type CheckoutSession } from "#src/renderer/api/cash-sale";

const order = {
  lines: [{ sku: "dress", quantity: 1 }],
  tenderMinor: 500,
  expectedTotal: 450,
  promotionCode: "",
};
const post = vi.fn<CheckoutSession["post"]>();
const session = {
  post,
  staffUserId: "usr_a",
  tenantId: "org_a",
  deviceId: "dev_a",
  shiftId: "shf_a",
  storeId: "sto_a",
};
const receipt = { saleId: "sale", receiptNumber: "100", totalMinor: 450, changeMinor: 50 };
beforeEach(() => {
  localStorage.clear();
  post.mockReset();
});
it("reuses one key after an interrupted request and blocks changed baskets", async () => {
  post.mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(Response.json(receipt));
  await expect(confirmCash(session, order, localStorage)).rejects.toThrow();
  await expect(
    confirmCash(session, { ...order, tenderMinor: 600 }, localStorage),
  ).rejects.toThrow();
  const result = await confirmCash(session, order, localStorage);
  expect(post).toHaveBeenCalledTimes(2);
  expect(post.mock.calls[0]).toEqual(post.mock.calls[1]);
  const [path, body, headers] = post.mock.calls[0]!;
  expect(path).toBe("/app/sales/finalize");
  expect(headers["Idempotency-Key"]).toBeTruthy();
  expect(JSON.parse(body)).toEqual({
    storeId: "sto_a",
    shiftId: "shf_a",
    deviceId: "dev_a",
    lines: order.lines,
    tenderMinor: 500,
    promotionCode: "",
  });
  result.acknowledge();
  expect(localStorage.length).toBe(0);
});
it("does not confirm a rejected, incomplete or mismatched sale", async () => {
  for (const response of [
    new Response(null, { status: 403 }),
    Response.json({}),
    Response.json({ ...receipt, changeMinor: 0 }),
  ]) {
    post.mockResolvedValueOnce(response);
    await expect(confirmCash(session, order, localStorage)).rejects.toThrow();
  }
});
