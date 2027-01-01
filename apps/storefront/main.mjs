/**
 * Stackra file contract:
 * Purpose: Authorize shop administration against a fresh POS store grant.
 * Boundary: public requests never choose a management tenant or receive credentials.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
 */
import storefront from "./worker.mjs";
import { route } from "./route.mjs";
import { domains } from "./domains.mjs";
const { handleDomains, refreshDomains } = domains;
import { handleOrders } from "./checkout.mjs";

const dashboard = "https://app.figentra.store";
const management = "https://api.figentra.store";
const fail = (status, error) => Response.json({ error }, { status });
async function snapshot(env, request, path) {
  const headers = new Headers({ accept: "application/json" });
  for (const key of ["authorization", "cookie"]) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }
  const response = await env.POS.fetch("https://api.figentra.store" + path, {
    headers,
    redirect: "manual",
  });
  if (!response.ok) throw new Error("POS lookup failed");
  return response.json();
}

async function publish(env, request, store, currency, shop) {
  const input = await request.json().catch(() => null);
  if (
    input?.storeId !== store.id ||
    input.currency !== currency ||
    typeof input.published !== "boolean" ||
    !["SAR", "EGP", "USD", "AED"].includes(currency)
  )
    return fail(409, "refresh_store");
  const slug = input.slug;
  if (
    typeof slug !== "string" ||
    slug !== slug.toLowerCase() ||
    route(slug + ".figentra.store")?.slug !== slug ||
    (shop && slug !== shop.slug)
  )
    return fail(400, "invalid_slug");
  const db = env.STOREFRONTS;
  const products = [];
  if (input.published) {
    const data = await snapshot(
      env,
      request,
      "/app/products?storeId=" + encodeURIComponent(store.id),
    );
    if (!Array.isArray(data.products)) return fail(503, "catalog_unavailable");
    const prices = new Intl.NumberFormat("en", {
      currency,
      style: "currency",
      currencyDisplay: "code",
    });
    for (const item of data.products) {
      if (item.active !== true || !Number.isSafeInteger(item.onHand) || item.onHand <= 0) continue;
      if (
        !Number.isSafeInteger(item.priceMinor) ||
        item.priceMinor < 0 ||
        typeof item.sku !== "string" ||
        !item.sku ||
        typeof item.name !== "string" ||
        !item.name
      )
        return fail(409, "invalid_catalog");
      products.push([item.sku, item.name, item.priceMinor, prices.format(item.priceMinor / 100)]);
    }
  }
  const changes = [
    db
      .prepare(
        "INSERT INTO shops(id,slug,name,published) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,published=excluded.published",
      )
      .bind(store.id, slug, store.name, Number(input.published)),
    db
      .prepare(
        "INSERT INTO shop_publications(shop_id,currency) VALUES(?,?) ON CONFLICT(shop_id) DO UPDATE SET currency=excluded.currency,synced_at=unixepoch()",
      )
      .bind(store.id, currency),
    db.prepare("DELETE FROM products WHERE shop_id=?").bind(store.id),
  ];
  // Chunk JSON values to stay under D1 binding limits. The batch commits all or nothing.
  for (let i = 0; i < products.length; i += 100) {
    changes.push(
      db
        .prepare(`INSERT INTO products(shop_id,sku,name,price_minor,display_price,currency,published)
    SELECT ?,value->>0,value->>1,value->>2,value->>3,?,1 FROM json_each(?)`)
        .bind(store.id, currency, JSON.stringify(products.slice(i, i + 100))),
    );
  }
  try {
    await db.batch(changes);
  } catch (error) {
    if (String(error).includes("shops.slug")) return fail(409, "slug_unavailable");
    throw error;
  }
  return Response.json({
    store,
    currency,
    shop: { name: store.name, slug, currency, published: input.published },
    publishedCount: products.length,
  });
}

async function manage(request, env, path) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (!["GET", "POST"].includes(request.method)) return fail(405, "method_not_allowed");
  if (!request.headers.get("authorization") && !request.headers.get("cookie"))
    return fail(401, "sign_in");
  if (request.method === "POST") {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
      return fail(415, "json_required");
    if (Number(request.headers.get("content-length")) > 4096) return fail(413, "too_large");
  }
  const { store, canManageStorefront, currency } = await snapshot(
    env,
    request,
    "/app/stores/selected",
  );
  if (!store?.id || store.status !== "open" || canManageStorefront !== true)
    return fail(403, "owner_required");
  const shop = await env.STOREFRONTS.prepare("SELECT id,slug,name,published FROM shops WHERE id=?")
    .bind(store.id)
    .first();
  if (path === "/manage/shop") {
    if (request.method === "GET")
      return Response.json({
        store,
        currency,
        shop: shop ? { ...shop, currency, published: !!shop.published } : null,
      });
    return publish(env, request, store, currency, shop);
  }
  if (!shop || request.headers.get("X-Store-Id") !== store.id) return fail(409, "refresh_store");
  if (path === "/manage/orders") return handleOrders(request, env, shop);
  if (path === "/manage/domains") return handleDomains(request, env, shop);
  return fail(404, "not_found");
}

export default {
  scheduled(_event, env, ctx) {
    ctx.waitUntil(refreshDomains(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== management) return storefront.fetch(request, env);
    if (request.headers.get("origin") !== dashboard) return fail(403, "dashboard_required");
    let response;
    try {
      response = await manage(request, env, url.pathname);
    } catch {
      response = fail(503, "storefront_unavailable");
    }
    const out = new Response(response.body, response);
    for (const [key, value] of Object.entries({
      "Access-Control-Allow-Origin": dashboard,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Store-Id",
      Vary: "Origin",
      "Cache-Control": "no-store",
    }))
      out.headers.set(key, value);
    return out;
  },
};
