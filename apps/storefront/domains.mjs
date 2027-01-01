/**
 * Stackra file contract:
 * Purpose: Manage merchant-owned hostnames after the parent handler authorizes the store.
 * Boundary: D1 records, DNS ownership checks and Cloudflare for SaaS. No browser-held API secrets.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
 */
const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error, status) => reply({ error }, status);
const now = () => Math.floor(Date.now() / 1000);
const pending = (row) => row.provider_id.startsWith("pending:");
const proofName = (host) => "_organza." + host;
const proofValue = (row) => "organza=" + row.proof;
const dnsLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** Convert Unicode names to DNS form and reject URLs, platform names, IPs and private suffixes. */
function customHostname(input) {
  if (typeof input !== "string" || !/^[\p{L}\p{M}\p{N}.-]+$/u.test(input) || input.length > 500)
    return null;
  let value;
  try {
    value = new URL("https://" + input).hostname;
  } catch {
    return null;
  }
  const parts = value.split(".");
  if (
    parts.length < 2 ||
    proofName(value).length > 253 ||
    !parts.every((x) => dnsLabel.test(x)) ||
    !/^(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(parts.at(-1)) ||
    [
      "figentra.store",
      "workers.dev",
      "pages.dev",
      "internal",
      "local",
      "localhost",
      "test",
      "example",
      "invalid",
      "onion",
    ].some((s) => value === s || value.endsWith("." + s))
  )
    return null;
  return value;
}

async function owns(row) {
  const name = proofName(row.hostname);
  const res = await fetch(
    "https://cloudflare-dns.com/dns-query?type=TXT&name=" + encodeURIComponent(name),
    {
      headers: { accept: "application/dns-json" },
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!res.ok) throw new Error("dns_unavailable");
  const answer = await res.json();
  if (answer.Status === 3) return false;
  if (answer.Status !== 0) throw new Error("dns_unavailable");
  return (
    answer.Answer?.some(
      (a) =>
        a.type === 16 &&
        a.name?.toLowerCase().replace(/\.$/, "") === name &&
        a.data === JSON.stringify(proofValue(row)),
    ) ?? false
  );
}

async function provider(env, method, row) {
  const root =
    "https://api.cloudflare.com/client/v4/zones/" +
    encodeURIComponent(env.CF_ZONE_ID) +
    "/custom_hostnames";
  const res = await fetch(
    root + (method === "POST" ? "" : "/" + encodeURIComponent(row.provider_id)),
    {
      method,
      headers: { Authorization: "Bearer " + env.CF_SAAS_TOKEN, "Content-Type": "application/json" },
      ...(method === "POST"
        ? {
            body: JSON.stringify({
              hostname: row.hostname,
              ssl: { method: "http", type: "dv", settings: { min_tls_version: "1.2" } },
            }),
          }
        : {}),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    },
  );
  const body = await res.json();
  if (!res.ok || body.success !== true) throw new Error("hostname_provider_error");
  const record = body.result;
  if (
    !record?.id ||
    (method !== "POST" && record.id !== row.provider_id) ||
    (method !== "DELETE" && record.hostname !== row.hostname)
  )
    throw new Error("hostname_mismatch");
  return record;
}

async function verify(env, row) {
  const db = env.STOREFRONTS;
  const identity = [row.hostname, row.shop_id, row.provider_id, row.proof];
  const valid = await owns(row);
  const record = valid ? await provider(env, pending(row) ? "POST" : "GET", row) : null;
  const owned = valid && record.status === "active";
  const ssl = owned && record.ssl?.status === "active";
  const changed = await db
    .prepare(`UPDATE domains SET provider_id=?,ownership_verified=?,certificate_active=?,valid_until=?,checked_at=unixepoch()
    WHERE hostname=? AND shop_id=? AND provider_id=? AND proof=? AND removing=0`)
    .bind(record?.id ?? row.provider_id, +owned, +ssl, ssl ? now() + 43_200 : 0, ...identity)
    .run();
  if (!changed.meta.changes && valid && pending(row)) {
    // A disconnect won the race with creation. Never attach this hostname to a new claim.
    const current = await db
      .prepare("SELECT provider_id FROM domains WHERE hostname=?")
      .bind(row.hostname)
      .first();
    if (current?.provider_id !== record.id)
      await provider(env, "DELETE", { ...row, provider_id: record.id });
  }
}

async function list(env, shop) {
  const { results } = await env.STOREFRONTS.prepare(
    "SELECT * FROM domains WHERE shop_id=? ORDER BY hostname",
  )
    .bind(shop.id)
    .all();
  return reply({
    platform: shop.slug + ".figentra.store",
    cname: env.STOREFRONT_CNAME ?? null,
    configured: Boolean(env.CF_ZONE_ID && env.CF_SAAS_TOKEN && env.STOREFRONT_CNAME),
    domains: results.map((row) => ({
      hostname: row.hostname,
      txtName: proofName(row.hostname),
      txtValue: proofValue(row),
      state: row.removing
        ? "removing"
        : row.ownership_verified && row.certificate_active && row.valid_until > now()
          ? "active"
          : pending(row)
            ? "unverified"
            : "pending",
    })),
  });
}

/** The caller must authenticate, check store permissions and enforce the dashboard origin. */
async function handleDomains(request, env, shop) {
  if (!shop?.id || !shop.slug) return fail("shop_required", 403);
  const db = env.STOREFRONTS;
  try {
    if (request.method === "GET") return await list(env, shop);
    if (request.method !== "POST") return fail("method_not_allowed", 405);
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
      return fail("json_required", 415);
    const body = await request.json().catch(() => null);
    const host = customHostname(body?.hostname);
    if (!host || !["connect", "verify", "disconnect"].includes(body?.action))
      return fail("invalid_request", 400);
    const row = await db
      .prepare("SELECT * FROM domains WHERE shop_id=? AND hostname=?")
      .bind(shop.id, host)
      .first();
    if (body.action === "disconnect") {
      if (!row) return fail("not_found", 404);
      const update = await db
        .prepare(
          "UPDATE domains SET removing=1, ownership_verified=0,certificate_active=0,valid_until=0 WHERE shop_id=? AND hostname=? AND provider_id=?",
        )
        .bind(shop.id, host, row.provider_id)
        .run();
      if (!update.meta.changes) return fail("claim_changed", 409);
      if (!pending(row)) {
        if (!env.CF_SAAS_TOKEN || !env.CF_ZONE_ID) return fail("provider_unavailable", 503);
        await provider(env, "DELETE", row);
      }
      await db
        .prepare(
          "DELETE FROM domains WHERE shop_id=? AND hostname=? AND provider_id=? AND removing=1",
        )
        .bind(shop.id, host, row.provider_id)
        .run();
    } else {
      if (!env.CF_SAAS_TOKEN || !env.CF_ZONE_ID || !env.STOREFRONT_CNAME)
        return fail("provider_unavailable", 503);
      if (body.action === "connect") {
        if (row) return await list(env, shop);
        const insert = await db
          .prepare(`INSERT INTO domains(hostname,shop_id,provider_id,proof,claimed_at)
          SELECT ?,?,?,?,unixepoch() WHERE (SELECT count(*) FROM domains WHERE shop_id=?)<10
          ON CONFLICT(hostname) DO NOTHING`)
          .bind(host, shop.id, "pending:" + crypto.randomUUID(), crypto.randomUUID(), shop.id)
          .run();
        if (!insert.meta.changes) return fail("unavailable_or_limit", 409);
      } else {
        if (!row || row.removing || !row.proof) return fail("not_found", 404);
        await verify(env, row);
      }
    }
    return await list(env, shop);
  } catch {
    return fail("verification_unavailable", 503);
  }
}

/** Renew short leases on verified names only. Missed checks cannot extend a lease. */
async function refreshDomains(env) {
  const db = env.STOREFRONTS;
  await db
    .prepare(
      "DELETE FROM domains WHERE provider_id LIKE 'pending:%' AND claimed_at < unixepoch()-86400",
    )
    .run();
  if (!env.CF_SAAS_TOKEN || !env.CF_ZONE_ID || !env.STOREFRONT_CNAME) return;
  const { results } = await db
    .prepare(`SELECT * FROM domains WHERE removing=0 AND provider_id NOT LIKE 'pending:%'
    AND proof IS NOT NULL AND checked_at<unixepoch()-10800 ORDER BY checked_at LIMIT 15`)
    .all();
  for (const row of results) {
    try {
      await verify(env, row);
    } catch {
      await db
        .prepare("UPDATE domains SET checked_at=unixepoch() WHERE provider_id=?")
        .bind(row.provider_id)
        .run();
      console.warn("Custom hostname refresh failed");
    }
  }
}

export const domains = { customHostname, handleDomains, refreshDomains };
