/**
 * Stackra file contract:
 * Purpose: Keep tenant context and credentials on storefront management calls.
 * Boundary: no live requests.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0294
 */
import { afterEach, expect, it, vi } from "vitest";
import { storefrontApi } from "../storefront-api.function";
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

it("binds store management to a fixed origin, store and operator", async () => {
  const send = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal("fetch", send);
  sessionStorage.setItem("retail-os.dev-token", "sample-token");
  const data = { action: "connect", hostname: "shop.example.com" };
  await storefrontApi("domains", "store-1", data);
  expect(send).toHaveBeenCalledWith(
    "https://api.figentra.store/manage/domains",
    expect.objectContaining({
      method: "POST",
      redirect: "error",
      credentials: "include",
      cache: "no-store",
      headers: expect.objectContaining({
        "X-Store-Id": "store-1",
        authorization: "Bearer sample-token",
      }),
      body: JSON.stringify(data),
    }),
  );
});
it("refuses unscoped order operations and failed responses", async () => {
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", send);
  await expect(storefrontApi("orders")).rejects.toThrow("store_required");
  expect(send).not.toHaveBeenCalled();
  await expect(storefrontApi("orders", "store-2")).rejects.toThrow("403");
});
