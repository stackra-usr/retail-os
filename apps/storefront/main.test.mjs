/**
 * Stackra file contract:
 * Purpose: Verify storefront publishing with live-shaped owner grants.
 * Boundary: Local POS stub and SQLite.
 * Runtime: Node tests
 * Governing contract: ADR 0294
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./main.mjs";
function fixture() {
  const db = new DatabaseSync(":memory:");
  for (const file of ["schema", "catalog", "domains", "checkout"])
    db.exec(readFileSync(new URL(file + ".sql", import.meta.url), "utf8"));
  const owner = {
    store: { id: "sto_one", name: "Rose", status: "open" },
    currency: "EGP",
    canManageStorefront: true,
  };
  const product = { sku: "L01", name: "Linen", priceMinor: 2300, onHand: 1, active: true };
  const catalog = {
    products: [
      product,
      { ...product, sku: "S02", onHand: 0 },
      { ...product, sku: "P03", active: false },
    ],
  };
  const env = {
    POS: {
      fetch: (url, { headers }) => {
        assert.equal(headers.get("authorization"), "Bearer stub");
        if (url.endsWith("/stores/selected")) return Response.json(owner);
        assert.ok(url.endsWith("/products?storeId=sto_one"));
        return Response.json(catalog);
      },
    },
    STOREFRONTS: {
      prepare: (sql) => ({
        bind: (...args) => ({
          run: () => db.prepare(sql).run(...args),
          first: () => db.prepare(sql).get(...args),
          all: () => ({ results: db.prepare(sql).all(...args) }),
        }),
      }),
      batch: (ops) => {
        db.exec("BEGIN");
        try {
          for (const op of ops) op.run();
          db.exec("COMMIT");
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      },
    },
  };
  const api = (body, path = "shop", headers = {}) =>
    worker.fetch(
      new Request("https://api.figentra.store/manage/" + path, {
        headers: {
          origin: "https://app.figentra.store",
          authorization: "Bearer stub",
          "Content-Type": "application/json",
          ...headers,
        },
        method: body ? "POST" : "GET",
        body: JSON.stringify(body),
      }),
      env,
    );
  const page = () => worker.fetch(new Request("https://rose.figentra.store/"), env);
  const publish = { storeId: "sto_one", slug: "rose", published: true, currency: "EGP" };
  return { owner, catalog, api, page, publish, db };
}
test("refresh is atomic and only publishes available products", async () => {
  const { api, page, publish, catalog, db } = fixture();
  const r = await api(publish);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).publishedCount, 1);
  assert.equal(db.prepare("SELECT price_minor FROM products").get().price_minor, 2300);
  assert.match(await (await page()).text(), /Linen/);
  catalog.products.push(catalog.products[0]);
  assert.equal((await api(publish)).status, 503);
  assert.match(await (await page()).text(), /Linen/);
  catalog.products = [];
  assert.equal((await api(publish)).status, 200);
  assert.doesNotMatch(await (await page()).text(), /Linen/);
  assert.equal((await api({ ...publish, published: false })).status, 200);
  assert.equal((await page()).status, 404);
});
test("owner grant, dashboard origin, POS currency and exact store are mandatory", async () => {
  const { owner, publish, api } = fixture();
  assert.equal((await api({ ...publish, slug: "api" })).status, 400);
  assert.equal((await api({ ...publish, currency: "USD" })).status, 409);
  assert.equal((await api({ ...publish, storeId: "other" })).status, 409);
  assert.equal((await api(publish, "shop", { origin: "https://rose.figentra.store" })).status, 403);
  assert.equal((await api(publish)).status, 200);
  assert.equal((await api(undefined, "orders", { "x-store-id": "other" })).status, 409);
  assert.equal((await api(undefined, "orders", { "x-store-id": "sto_one" })).status, 200);
  owner.canManageStorefront = false;
  assert.equal((await api(publish)).status, 403);
});
