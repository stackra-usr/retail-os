/**
 * Stackra file contract:
 * Purpose: Match partner redirect URIs exactly against registered HTTPS callbacks.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the RedirectService declaration in this file. */
export class RedirectService extends Service {
  /** Documents the RedirectService registered declaration in this file. */
  registered(uri: string, approved: readonly string[]): boolean {
    if (!approved.includes(uri) || uri.includes("#")) return false;
    try {
      const url = new URL(uri);
      return url.protocol === "https:" && !url.username && !url.password && url.href === uri;
    } catch {
      return false;
    }
  }
}
