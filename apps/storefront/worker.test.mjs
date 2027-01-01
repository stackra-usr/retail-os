/**
 * Purpose: Exercise the public read model with real SQL and isolated fixtures.
 * Boundary: local SQLite only.
 * Runtime: Node test runner
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./worker.mjs";

function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  db.exec(`INSERT INTO shops VALUES ('a','rose','Rose & Co',1),('b','iris','Iris',1),('c','hidden','Private',0);
    INSERT INTO domains VALUES ('shop.example.com','a','abc',1,1,unixepoch()+60);
    INSERT INTO products VALUES ('a','1','<script>dress</script>','SAR 100',1),('a','2','Draft','SAR 10',0),('b','1','Pearls','SAR 50',1);`);
  const env = {
    STOREFRONTS: {
      prepare: (sql) => ({
        bind: (...args) => ({
          first: () => db.prepare(sql).get(...args),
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
  return { get, db };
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
