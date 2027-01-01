/**
 * Stackra file contract:
 * Purpose: Contact the merchant management Worker using the dashboard operator session.
 * Boundary: typed storefront HTTP client, without Cloudflare credentials.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { readOperatorToken } from "#src/runtime/read-operator-token.function";

/** The Worker checks the store selection again on every request. */
export async function storefrontApi<T>(
  path: "shop" | "domains" | "orders",
  storeId?: string,
  body?: object,
): Promise<T> {
  if (path !== "shop" && !storeId) throw new Error("store_required");
  const token = readOperatorToken();
  const headers: Record<string, string> = { accept: "application/json" };
  if (token) headers.authorization = "Bearer " + token;
  if (storeId) headers["X-Store-Id"] = storeId;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch("https://api.figentra.store/manage/" + path, {
    method: body ? "POST" : "GET",
    headers,
    credentials: "include",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error(String(response.status));
  return (await response.json()) as T;
}
