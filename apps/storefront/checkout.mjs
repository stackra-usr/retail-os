/**
 * Stackra file contract:
 * Purpose: List pickup requests and transition statuses for the authorized shop.
 * Boundary: D1 snapshots and public product data. No payment capture or inventory promise.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
 */
import { checkout } from "./checkout-core.mjs";
const { readBody, UUID, ORDER_FIELDS } = checkout;
const json = (value, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });

// Only invoke after the management gateway has authenticated and authorized the merchant.
export async function handleOrders(request, env, shop) {
  if (!shop?.id) return json({ error: "Merchant required" }, 403);
  const db = env.STOREFRONTS;
  if (request.method === "GET") {
    const rows = await db
      .prepare(`SELECT ${ORDER_FIELDS} FROM pickup_orders WHERE shop_id=?
      ORDER BY status IN ('received','ready') DESC, created_at DESC, id LIMIT 100`)
      .bind(shop.id)
      .all();
    return json({ orders: rows.results.map((row) => ({ ...row, lines: JSON.parse(row.lines) })) });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return json({ error: "JSON required" }, 415);
  let body;
  try {
    body = JSON.parse(await readBody(request));
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (
    typeof body?.id !== "string" ||
    !UUID.test(body.id) ||
    !["ready", "declined", "collected"].includes(body?.status)
  )
    return json({ error: "Invalid order update" }, 400);
  const result = await db
    .prepare(`
    UPDATE pickup_orders SET status=?1
    WHERE shop_id=?2 AND id=?3 AND (status=?1
      OR (status='received' AND ?1 IN ('ready','declined'))
      OR (status='ready' AND ?1 IN ('collected','declined')))
    RETURNING id,status
  `)
    .bind(body.status, shop.id, body.id)
    .first();
  return result ? json(result) : json({ error: "Order missing or transition unavailable" }, 409);
}
