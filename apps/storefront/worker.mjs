/**
 * Stackra file contract:
 * Purpose: route public storefronts by exact, verified hostname.
 * Boundary: published stores and unpaid pickup requests only. No staff credentials.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
 */
import { route } from "./route.mjs";
import { checkout } from "./checkout-core.mjs";
const { lookup, money, placeOrder, priced, quote, readBody, selection } = checkout;
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const styles = `
  *{box-sizing:border-box}
  body{background:#faf8f2;color:#291821;margin:0 auto;width:min(1120px,90%);padding-block:5vh;font:16px/1.5 system-ui;overflow-wrap:anywhere}
  h1,h2{font:normal clamp(42px,7vw,88px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:18px 0}
  h2{font-size:28px}a{color:#752036;text-underline-offset:4px}
  header,footer{border-bottom:1px solid #baaaa1;padding-bottom:24px}
  footer{margin-top:48px;border-block:1px solid #baaaa1;padding:24px 0}
  small{color:#752036;letter-spacing:.12em}
  .collection{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,246px),1fr));gap:20px;margin:30px 0}
  article{background:white;padding:26px;border-top:3px solid #752036;display:flex;flex-direction:column;align-items:flex-start}
  article label{margin-top:auto;padding-top:24px}
  input,button{font:inherit;color:inherit;border:1px solid #baaaa1;padding:10px;background:#fff}
  input[type=number]{width:5em;margin-left:10px}
  input[name=code]{width:min(100%,26em)}
  button{background:#66162a;color:white;cursor:pointer;border-color:#66162a;padding:12px 20px}
  .row{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}
  .bar{position:sticky;bottom:0;background:#faf8f2;border-top:1px solid #baaaa1;padding:14px 0}
  .summary{max-width:680px;background:white;padding:clamp(16px,4vw,38px);margin-top:26px}
  .summary .row{padding:14px 0;border-bottom:1px solid #ddd2ca}
  .summary button{margin-top:12px}
  code{display:block;padding:12px;background:#faf8f2;user-select:all;font-size:15px}
  `;
const hidden = (name, value) => `<input type="hidden" name="${name}" value="${escape(value)}">`;
const quantity = (sku, qty) =>
  `${hidden("sku", sku)}<label>Quantity<input type="number" name="qty" min="0" max="20" value="${qty}" required aria-label="Quantity for ${escape(sku)}"></label>`;
const form = (path, shop) => `<form action="/${path}" method="post">${hidden("shop", shop.slug)}`;
function page(shop, content) {
  const name = escape(shop.name);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${name} — Collection</title><style>${styles}</style>
    <header><div class="row"><a href="/">Collection</a><a href="#track">Track an order</a></div><h1>${name}</h1></header>
    <main>${content}</main>
    <footer id="track"><h2>Track an order</h2>
    ${form("track", shop)}<label>Private tracking code<br><input name="code" autocomplete="off" required maxlength="36"></label>
    <button>Check status</button></form></footer></html>`;
}
function catalog(shop, items) {
  const cards = items
    .map(
      (item) => `<article>
    <small>${escape(item.sku)}</small><h2>${escape(item.name)}</h2>
    ${priced(item) ? money(item.price_minor, item.currency) + quantity(item.sku, 0) : escape(item.display_price) + "<p>Unavailable for pickup</p>"}
    </article>`,
    )
    .join("");
  return page(
    shop,
    `${form("cart", shop)}<div class="collection">${cards || "<p>No pieces are available yet.</p>"}</div>
    ${items.some(priced) ? '<div class="row bar"><span>Choose quantities above. Pay at pickup.</span><button>Review cart →</button></div>' : ""}
    </form>`,
  );
}
function summary(order, edit) {
  return (
    order.lines
      .map(
        (item) => `<div class="row">
    <span>${escape(item.name)} · ${escape(item.sku)}</span>
    ${edit ? quantity(item.sku, item.quantity) : "× " + item.quantity}
    <span>${money(item.price_minor * item.quantity, order.currency)}</span>
    </div>`,
      )
      .join("") +
    `<div class="row"><b>Total</b><b>${money(order.total_minor, order.currency)}</b></div>`
  );
}
function cart(shop, order) {
  return page(
    shop,
    `<section class="summary"><small>PAY AT PICKUP</small><h2>Review your cart</h2>
    ${form("cart", shop)}${summary(order, true)}
    <p>Set quantity to zero to remove a piece.</p><button>Update cart</button>
    <p>Wait for the store to confirm availability before visiting. No payment is taken online.</p>
    ${hidden("code", crypto.randomUUID())}${hidden("snapshot", JSON.stringify(order))}
    <button formaction="/checkout">Request pickup · ${money(order.total_minor, order.currency)}</button></form></section>`,
  );
}
const messages = {
  received: [
    "Request received",
    "Your items are awaiting confirmation. Please check back before visiting.",
  ],
  ready: ["Ready for pickup", "Bring your order reference and pay at the store."],
  declined: ["Request declined", "The store could not fulfill this request."],
  collected: ["Collected", "The store marked this order as collected."],
};
function receipt(shop, order, code) {
  const [title, description] = messages[order.status];
  return page(
    shop,
    `<section class="summary"><small>PAY AT PICKUP</small><h2>${title}</h2>
    <p>${description}</p><p>Order reference</p><code>${escape(order.id)}</code>
    <p>Save your private tracking code to check this order later.</p><code>${escape(code)}</code>
    ${summary(order, false)}<p>This is a pickup request, not a payment receipt.</p></section>`,
  );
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
            "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "same-origin",
          ...(status === 405 ? { Allow: url.pathname === "/" ? "GET, HEAD" : "POST" } : {}),
        },
      });
    const target = route(url.hostname);
    if (
      !target ||
      !["/", "/cart", "/checkout", "/track"].includes(url.pathname) ||
      url.protocol !== "https:" ||
      url.port
    )
      return reply(404, "Store unavailable");
    const browsing = url.pathname === "/";
    if (browsing ? !["GET", "HEAD"].includes(request.method) : request.method !== "POST")
      return reply(405, "Method not allowed");
    if (!browsing) {
      if (request.headers.get("origin") !== url.origin)
        return reply(403, "Same-origin form required");
      if (
        request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded"
      )
        return reply(415, "Form required");
    }
    try {
      const db = env.STOREFRONTS;
      const shop = target.slug
        ? await db
            .prepare("SELECT id,name,slug FROM shops WHERE published=1 AND slug=?")
            .bind(target.slug)
            .first()
        : await db
            .prepare(
              "SELECT s.id,s.name,s.slug FROM shops s JOIN domains d ON s.id=d.shop_id WHERE s.published=1 AND d.hostname=? AND d.ownership_verified=1 AND d.certificate_active=1 AND d.valid_until>unixepoch()",
            )
            .bind(target.hostname)
            .first();
      if (!shop) return reply(404, "Store unavailable");
      if (browsing) {
        const items = await db
          .prepare(
            "SELECT sku,name,display_price,price_minor,currency FROM products WHERE published=1 AND shop_id=? ORDER BY name,sku LIMIT 100",
          )
          .bind(shop.id)
          .all();
        return reply(200, catalog(shop, items.results));
      }
      const text = await readBody(request);
      if (text === null) return reply(413, "Request too large");
      const data = new URLSearchParams(text);
      if (data.get("shop") !== shop.slug) return reply(409, "Store changed. Please reload.");
      const error = (status, message) =>
        reply(status, page(shop, `<p>${message}</p><a href="/">Return to collection</a>`));
      if (url.pathname === "/cart") {
        const selected = selection(data);
        if (!selected) return error(400, "Select 1–20 different pieces with up to 20 of each.");
        const order = await quote(db, shop, selected);
        if (!order)
          return error(
            409,
            "Some pieces are unavailable or use different currencies. Review the collection.",
          );
        return reply(200, cart(shop, order));
      }
      const code = data.get("code")?.trim();
      if (url.pathname === "/track") {
        const order = await lookup(db, shop, code);
        return order
          ? reply(200, receipt(shop, order, code))
          : error(404, "Order unavailable. Check your private code.");
      }
      const order = await placeOrder(db, shop, data);
      return order
        ? reply(200, receipt(shop, order, code))
        : error(
            409,
            "Cart details changed. Go back and update your cart before requesting pickup.",
          );
    } catch {
      return reply(503, "Store temporarily unavailable");
    }
  },
};
