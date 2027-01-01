/**
 * Stackra file contract:
 * Purpose: route public storefronts by exact, verified hostname.
 * Boundary: read-only public projection, no staff credentials or checkout writes.
 * Runtime: Cloudflare Workers
 */
const platform = "figentra.store";
const reserved = new Set([
  "app",
  "api",
  "docs",
  "auth",
  "www",
  "admin",
  "assets",
  "mail",
  "cdn",
  "storefront",
  "status",
  "support",
  "dashboard",
  "origin",
  "shops",
  "checkout",
  "fallback",
]);
const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function route(host) {
  if (
    host === platform ||
    host.length > 253 ||
    !host.includes(".") ||
    host.endsWith(".workers.dev") ||
    !host.split(".").every((part) => label.test(part)) ||
    /^([0-9]+\.)+[0-9]+$/.test(host)
  )
    return null;
  if (host.endsWith("." + platform)) {
    const slug = host.slice(0, -platform.length - 1);
    if (!label.test(slug) || reserved.has(slug) || slug.startsWith("xn--")) return null;
    return { slug };
  }
  return { hostname: host };
}

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
function catalog(shop, items) {
  const name = escape(shop.name);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${name} — Collection</title>
  <style>body{background:#faf8f2;color:#291821;margin:6vw;font:16px system-ui}h1,h2{font:normal clamp(42px,7vw,96px) Georgia,serif;margin:20px 0}h2{font-size:26px}header{border-bottom:1px solid #baaaa1;padding-bottom:30px}small{color:#752036;letter-spacing:.14em}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:20px;margin:36px 0}article{background:white;padding:30px;overflow-wrap:anywhere;border-top:3px solid #752036}</style>
  <header><small>COLLECTION</small><h1>${name}</h1></header><main>${items.map((item) => `<article><small>${escape(item.sku)}</small><h2>${escape(item.name)}</h2>${escape(item.display_price)}</article>`).join("") || "<p>No pieces are available yet.</p>"}</main></html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const reply = (status, body) =>
      new Response(request.method === "HEAD" ? null : body, {
        status,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy":
            "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          ...(status === 405 ? { Allow: "GET, HEAD" } : {}),
        },
      });
    if (!["GET", "HEAD"].includes(request.method)) return reply(405, "Method not allowed");
    const target = route(url.hostname);
    if (!target || url.pathname !== "/" || url.protocol !== "https:" || url.port)
      return reply(404, "Store unavailable");
    try {
      const db = env.STOREFRONTS;
      const shop = target.slug
        ? await db
            .prepare("SELECT id,name FROM shops WHERE published=1 AND slug=?")
            .bind(target.slug)
            .first()
        : await db
            .prepare(
              "SELECT s.id,s.name FROM shops s JOIN domains d ON s.id=d.shop_id WHERE s.published=1 AND d.hostname=? AND d.ownership_verified=1 AND d.certificate_active=1 AND d.valid_until>unixepoch()",
            )
            .bind(target.hostname)
            .first();
      if (!shop) return reply(404, "Store unavailable");
      const items = await db
        .prepare(
          "SELECT sku,name,display_price FROM products WHERE published=1 AND shop_id=? ORDER BY name,sku LIMIT 100",
        )
        .bind(shop.id)
        .all();
      return reply(200, catalog(shop, items.results));
    } catch {
      return reply(503, "Store temporarily unavailable");
    }
  },
};
