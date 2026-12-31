/**
 * Stackra file contract:
 * Purpose: Resolve an operating location inside the current organization.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the StoreService declaration in this file. */
export class StoreService extends Service {
  /** Documents the StoreService isOpen declaration in this file. */
  isOpen(
    organization: string,
    store: { organization: string; status: "open" | "closed" | "suspended" },
  ): boolean {
    return !!organization && store.organization === organization && store.status === "open";
  }
}
