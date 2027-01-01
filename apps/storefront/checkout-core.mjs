/**
 * Stackra file contract:
 * Purpose: Accept pay-on-pickup requests. Only the merchant can mark them ready or collected.
 * Boundary: D1 snapshots and public product data. No payment capture or inventory promise.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
 */
const MAX_BODY = 49_152;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const ORDER_FIELDS = "id,status,created_at,currency,total_minor,lines";

async function readBody(request) {
  if (!request.body || Number(request.headers.get("content-length")) > MAX_BODY) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0,
    text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

function priced(item) {
  return (
    Number.isSafeInteger(item.price_minor) &&
    item.price_minor >= 0 &&
    /^[A-Z]{3}$/.test(item.currency)
  );
}

function money(amount, currency) {
  const format = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  });
  return format.format(amount / 10 ** format.resolvedOptions().maximumFractionDigits);
}

function selection(form) {
  const skus = form.getAll("sku");
  const quantities = form.getAll("qty");
  if (
    !skus.length ||
    skus.length > 100 ||
    skus.length !== quantities.length ||
    new Set(skus).size !== skus.length
  )
    return null;
  const lines = [];
  for (const [i, sku] of skus.entries()) {
    const qty = quantities[i];
    if (!sku || sku.length > 256 || !/^(?:[0-9]|1[0-9]|20)$/.test(qty)) return null;
    if (qty !== "0") lines.push({ sku, quantity: Number(qty) });
  }
  return lines.length && lines.length <= 20 ? lines : null;
}

async function quote(db, shop, items) {
  const products = await db
    .prepare(`
    SELECT sku,name,price_minor,currency FROM products
    WHERE shop_id=? AND published=1 AND sku IN (SELECT value FROM json_each(?))
  `)
    .bind(shop.id, JSON.stringify(items.map((item) => item.sku)))
    .all();
  const map = new Map(products.results.map((item) => [item.sku, item]));
  const currency = products.results[0]?.currency;
  const lines = [];
  let total_minor = 0;
  for (const { sku, quantity } of items) {
    const product = map.get(sku);
    if (!product || !priced(product) || product.currency !== currency) return null;
    const { name, price_minor } = product;
    total_minor += price_minor * quantity;
    if (!Number.isSafeInteger(total_minor)) return null;
    lines.push({ sku, name, price_minor, quantity });
  }
  return { lines, currency, total_minor };
}

async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (v) => v.toString(16).padStart(2, "0")).join("");
}

async function lookup(db, shop, code) {
  if (!UUID.test(code)) return null;
  const row = await db
    .prepare(`SELECT ${ORDER_FIELDS} FROM pickup_orders WHERE shop_id=? AND key_hash=?`)
    .bind(shop.id, await digest(code))
    .first();
  return row ? { ...row, lines: JSON.parse(row.lines) } : null;
}

// Both the quote and every individual line must still match at the instant of insertion.
// The unique key handles concurrent submissions and a lost response without a second order.
async function placeOrder(db, shop, form) {
  const code = form.get("code");
  if (!UUID.test(code)) return null;
  const snapshot = form.get("snapshot");
  const existing = await lookup(db, shop, code);
  if (!existing) {
    const selected = selection(form);
    if (!selected) return null;
    const current = await quote(db, shop, selected);
    if (!current || snapshot !== JSON.stringify(current)) return null;
    const { lines, currency, total_minor } = current;
    await db
      .prepare(`
      INSERT INTO pickup_orders(id,shop_id,key_hash,lines,currency,total_minor)
      SELECT ?1,?2,?3,?4,?5,?6
      WHERE EXISTS (SELECT 1 FROM shops WHERE id=?2 AND published=1)
        AND NOT EXISTS (
          SELECT 1 FROM json_each(?4) line
          WHERE NOT EXISTS (
            SELECT 1 FROM products p
            WHERE p.shop_id=?2 AND p.published=1 AND p.currency=?5
              AND p.sku=json_extract(line.value,'$.sku')
              AND p.price_minor=json_extract(line.value,'$.price_minor')
              AND p.name=json_extract(line.value,'$.name')
          )
        )
      ON CONFLICT(shop_id,key_hash) DO NOTHING
    `)
      .bind(
        crypto.randomUUID(),
        shop.id,
        await digest(code),
        JSON.stringify(lines),
        currency,
        total_minor,
      )
      .run();
  }
  const order = existing ?? (await lookup(db, shop, code));
  if (!order) return null;
  const { lines, currency, total_minor } = order;
  const selected = selection(form);
  return snapshot === JSON.stringify({ lines, currency, total_minor }) &&
    JSON.stringify(selected) ===
      JSON.stringify(lines.map(({ sku, quantity }) => ({ sku, quantity })))
    ? order
    : null;
}

export const checkout = {
  readBody,
  priced,
  money,
  selection,
  quote,
  lookup,
  placeOrder,
  UUID,
  ORDER_FIELDS,
};
