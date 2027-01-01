/**
 * Stackra file contract:
 * Purpose: route public storefronts by exact, verified hostname.
 * Boundary: DNS label parsing only. No database access.
 * Runtime: Cloudflare Workers
 * Governing contract: ADR 0294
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
