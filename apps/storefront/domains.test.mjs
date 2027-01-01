/**
 * Stackra file contract:
 * Purpose: Exercise domain registration, revocation and tenant isolation.
 * Boundary: real SQL with mock DNS and certificate provider.
 * Runtime: Node
 * Governing contract: ADR 0294
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { domains } from "./domains.mjs";
const { customHostname, handleDomains, refreshDomains } = domains;

const shop = { id: "a", slug: "rose" };
const other = { id: "b", slug: "iris" };
const hostname = "boutique.example.com";
function fixture() {
  const db = new DatabaseSync(":memory:");
  for (const file of ["schema.sql", "domains.sql"])
    db.exec(readFileSync(new URL(file, import.meta.url), "utf8"));
  db.exec("INSERT INTO shops VALUES ('a','rose','Rose',1),('b','iris','Iris',1)");
  const env = {
    CF_ZONE_ID: "zone",
    CF_SAAS_TOKEN: "test",
    STOREFRONT_CNAME: "fallback.figentra.store",
    STOREFRONTS: {
      prepare: (sql) => {
        const statement = db.prepare(sql);
        const bound = (...args) => ({
          first: () => statement.get(...args),
          all: () => ({ results: statement.all(...args) }),
          run: () => ({ meta: statement.run(...args) }),
        });
        return { ...bound(), bind: bound };
      },
    },
  };
  const call = (action, actor = shop, host = hostname) =>
    handleDomains(
      new Request(
        "https://api.figentra.store/manage/domains",
        action
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action, hostname: host }),
            }
          : {},
      ),
      env,
      actor,
    );
  return { db, env, call };
}
test("rejects reserved, invalid, private and platform hostnames", () => {
  for (const host of [
    "https://site.com",
    "127.0.0.1",
    "*.site.com",
    "admin.figentra.store",
    "shop.workers.dev",
    "a.com:80",
    "shop.internal",
    "shop.com/path",
    "example.com.",
    "a..com",
    "bad@shop.com",
    "0x7f000001",
  ])
    assert.equal(customHostname(host), null, host);
  assert.equal(customHostname("SHOP.Example.COM"), "shop.example.com");
  assert.equal(customHostname("bücher.com"), "xn--bcher-kva.com");
});
test("one claim per hostname and only the owner can see or change it", async () => {
  const { call } = fixture();
  assert.equal((await call("connect")).status, 200);
  assert.equal((await call("connect", other, hostname.toUpperCase())).status, 409);
  assert.equal((await call("disconnect", other)).status, 404);
  assert.equal((await call("verify", other)).status, 404);
  assert.deepEqual((await (await call(null, other)).json()).domains, []);
  assert.equal((await call("connect", null)).status, 403);
  assert.equal((await call("disconnect")).status, 200);
  assert.equal((await call("connect", other)).status, 200);
});
test("no custom hostname before DNS proof and no serving until the certificate is active", async (t) => {
  const { call, db, env } = fixture();
  const result = await (await call("connect")).json();
  const challenge = result.domains[0];
  assert.equal(challenge.state, "unverified");
  let txt = "incorrect",
    status = "pending_validation",
    deleted = false;
  const provider = t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.includes("cloudflare-dns.com")) {
      assert.equal(options.headers.Authorization, undefined);
      return Response.json({
        Status: 0,
        Answer: [{ type: 16, name: challenge.txtName, data: JSON.stringify(txt) }],
      });
    }
    assert.equal(options.headers.Authorization, "Bearer test");
    if (options.method === "DELETE" && !deleted) throw new Error("provider offline");
    return Response.json({
      success: true,
      result: { id: "cf-domain", hostname, status: "active", ssl: { status } },
    });
  });
  const state = async () => (await (await call("verify")).json()).domains[0].state;
  assert.equal(await state(), "unverified");
  assert.equal(provider.mock.callCount(), 1);
  txt = challenge.txtValue;
  assert.equal(await state(), "pending");
  assert.equal(provider.mock.calls.at(-1).arguments[1].method, "POST");
  status = "active";
  assert.equal(await state(), "active");
  assert.equal(provider.mock.calls.at(-1).arguments[1].method, "GET");
  db.exec("UPDATE domains SET checked_at=0");
  txt = "removed";
  await refreshDomains(env);
  assert.equal(db.prepare("SELECT valid_until FROM domains").get().valid_until, 0);
  txt = challenge.txtValue;
  assert.equal(await state(), "active");
  assert.equal((await call("disconnect")).status, 503);
  assert.equal(db.prepare("SELECT valid_until FROM domains").get().valid_until, 0);
  assert.equal((await call("verify")).status, 404);
  deleted = true;
  assert.equal((await call("disconnect")).status, 200);
  assert.deepEqual((await (await call()).json()).domains, []);
});
test("expired unfinished claims can be released without a provider call", async () => {
  const { call, db, env } = fixture();
  await call("connect");
  db.exec("UPDATE domains SET claimed_at=0");
  await refreshDomains(env);
  assert.equal((await call("connect", other)).status, 200);
});
