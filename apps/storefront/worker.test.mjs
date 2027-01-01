/**
 * Stackra file contract:
 * Purpose: Exercise the public read model with real SQL and isolated fixtures.
 * Boundary: local SQLite only.
 * Runtime: Node test runner
 * Governing contract: ADR 0294
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./worker.mjs";
import { handleOrders } from "./checkout.mjs";

function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  db.exec(`INSERT INTO shops VALUES ('a','rose','Rose & Co',1),('b','iris','Iris',1),('c','hidden','Private',0);
    INSERT INTO domains VALUES ('shop.example.com','a','abc',1,1,unixepoch()+60);
    INSERT INTO products VALUES ('a','1','<script>dress</script>','SAR 100',1),('a','2','Draft','SAR 10',0),('b','1','Pearls','SAR 50',1);`);
  for (const file of ["catalog.sql", "checkout.sql"])
    db.exec(readFileSync(new URL(file, import.meta.url), "utf8"));
  db.exec(
    "UPDATE products SET currency='SAR', price_minor=CASE WHEN shop_id='a' THEN 10000 ELSE 5000 END",
  );
  const env = {
    STOREFRONTS: {
      prepare: (sql) => ({
        bind: (...args) => ({
          first: () => db.prepare(sql).get(...args),
          run: () => db.prepare(sql).run(...args),
          all: () => ({ results: db.prepare(sql).all(...args) }),
        }),
      }),
    },
  };
  const get = (host, method = "GET") =>
    worker.fetch(
      new Request("https://" + host, {
        method,
        headers: { "X-Forwarded-Host": "iris.figentra.store" },
      }),
      env,
    );
  const post = (path, data, host = "rose.figentra.store", origin = "https://" + host) =>
    worker.fetch(
      new Request("https://" + host + path, {
        method: "POST",
        body: new URLSearchParams(data),
        headers: { origin },
      }),
      env,
    );
  const manage = (id, data) =>
    handleOrders(
      new Request(
        "https://app.figentra.store/manage/orders",
        data
          ? {
              method: "POST",
              body: JSON.stringify(data),
              headers: { "content-type": "application/json" },
            }
          : {},
      ),
      env,
      { id },
    );
  return { get, db, post, manage };
}
test("default and verified domain share only published entries", async () => {
  const { get } = fixture();
  const res = await get("ROSE.figentra.store/?shop=iris");
  assert.equal(res.status, 200);
  const page = await res.text();
  assert.match(page, /Rose &amp; Co/);
  assert.match(page, /&lt;script&gt;dress/);
  assert.doesNotMatch(page, /Draft|Pearls|<script>/);
  assert.equal(page, await (await get("shop.example.com")).text());
  assert.match(await (await get("iris.figentra.store")).text(), /Pearls/);
});
test("reserved, unpublished, unknown and nested hosts fail closed", async () => {
  const { get } = fixture();
  for (const h of ["app", "api", "auth", "docs", "www", "nested.rose", "hidden", "missing"]) {
    assert.equal((await get(h + ".figentra.store")).status, 404);
  }
  for (const h of [
    "figentra.store",
    "rose.figentra.store.example.com",
    "other.shop.example.com",
    "rose.figentra.store/admin",
  ])
    assert.equal((await get(h)).status, 404);
});
test("domain must retain both verification and an active certificate", async () => {
  for (const condition of [
    "ownership_verified=0",
    "certificate_active=0",
    "valid_until=unixepoch()",
  ]) {
    const { get, db } = fixture();
    db.exec("UPDATE domains SET " + condition);
    assert.equal((await get("shop.example.com")).status, 404);
    assert.equal((await get("rose.figentra.store")).status, 200);
  }
});
test("no shared caching, writes or fallback tenant on outage", async () => {
  const { get } = fixture();
  const head = await get("rose.figentra.store", "HEAD");
  assert.equal(head.headers.get("cache-control"), "no-store");
  assert.equal(await head.text(), "");
  assert.equal((await get("rose.figentra.store", "POST")).status, 405);
  assert.equal((await worker.fetch(new Request("https://rose.figentra.store"), {})).status, 503);
});
async function cartFields(post) {
  const cart = await post("/cart", { shop: "rose", sku: "1", qty: "2", price_minor: "1" });
  assert.equal(cart.status, 200);
  const html = await cart.text();
  assert.match(html, /SAR\s*200\.00/);
  assert.doesNotMatch(html, /<script>/);
  const code = html.match(/name="code" value="([^"]+)"/)[1];
  const snapshot = html
    .match(/name="snapshot" value="([^"]+)"/)[1]
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
  return { shop: "rose", sku: "1", qty: "2", code, snapshot };
}
test("checkout uses current server prices, persists once per code, and recovers a lost response", async () => {
  const { post, db, manage } = fixture();
  const fields = await cartFields(post);
  const [a, b] = await Promise.all([post("/checkout", fields), post("/checkout", fields)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.match(await a.text(), /Request received/);
  assert.equal(db.prepare("SELECT count(*) n FROM pickup_orders").get().n, 1);
  const row = db.prepare("SELECT * FROM pickup_orders").get();
  assert.notEqual(row.key_hash, fields.code);
  assert.equal(row.total_minor, 20_000);
  assert.equal(row.status, "received");
  assert.equal((await post("/checkout", { ...fields, qty: "3" })).status, 409);
  db.exec("UPDATE products SET published=0");
  const retry = await post("/checkout", fields);
  assert.match(await retry.text(), new RegExp(row.id));
  const list = await (await manage("a")).json();
  assert.equal(list.orders[0].lines[0].quantity, 2);
  assert.equal(list.orders[0].key_hash, undefined);
});
test("cross-tenant shopper access and unauthorized order transitions fail", async () => {
  const { post, manage } = fixture();
  const fields = await cartFields(post);
  await post("/checkout", fields);
  const {
    orders: [{ id }],
  } = await (await manage("a")).json();
  const tracking = { shop: "rose", code: fields.code };
  assert.equal((await post("/track", { ...tracking, code: id })).status, 404);
  assert.equal(
    (await post("/track", { ...tracking, shop: "iris" }, "iris.figentra.store")).status,
    404,
  );
  assert.equal((await post("/checkout", fields, "iris.figentra.store")).status, 409);
  assert.deepEqual((await (await manage("b")).json()).orders, []);
  assert.equal((await manage("b", { id, status: "ready" })).status, 409);
  assert.equal((await manage("a", { id, status: "collected" })).status, 409);
  assert.equal((await manage("a", { id, status: "ready" })).status, 200);
  assert.match(
    await (await post("/track", tracking, "shop.example.com")).text(),
    /Ready for pickup/,
  );
  assert.equal((await manage("a", { id, status: "collected" })).status, 200);
  assert.equal((await manage("a", { id, status: "declined" })).status, 409);
  assert.match(await (await post("/track", tracking)).text(), /Collected/);
});
test("form boundaries reject invalid quantities, unpublished products and cross-origin writes", async () => {
  const { post } = fixture();
  const form = { shop: "rose", sku: "1", qty: "1" };
  for (const qty of ["0", "-1", "21", "1.5", "NaN"])
    assert.equal((await post("/cart", { ...form, qty })).status, 400);
  for (const sku of ["2", "3"]) assert.equal((await post("/cart", { ...form, sku })).status, 409);
  assert.equal((await post("/cart", { ...form, sku: "a".repeat(50_000) })).status, 413);
  assert.equal(
    (await post("/cart", form, "rose.figentra.store", "https://other.example")).status,
    403,
  );
});
test("price drift, an unpublished item or tampered snapshot requires renewed confirmation", async () => {
  const { post, db } = fixture();
  const fields = await cartFields(post);
  assert.equal(
    (await post("/checkout", { ...fields, snapshot: fields.snapshot.replace("20000", "1") }))
      .status,
    409,
  );
  db.exec("UPDATE products SET price_minor=20000");
  assert.equal((await post("/checkout", fields)).status, 409);
  db.exec("UPDATE products SET price_minor=10000,published=0");
  assert.equal((await post("/checkout", fields)).status, 409);
  assert.equal(db.prepare("SELECT count(*) n FROM pickup_orders").get().n, 0);
});
