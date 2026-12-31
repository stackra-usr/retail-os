/**
 * Stackra file contract:
 * Purpose: Filter outbound events against the current grant and subscription.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the SubscriptionService declaration in this file. */
export class SubscriptionService extends Service {
  /** Documents the SubscriptionService deliver declaration in this file. */
  deliver(
    event: "sale.completed" | "inventory.changed" | "refund.posted",
    subscriptions: readonly string[],
    grants: readonly string[],
    active: boolean,
  ): boolean {
    const required = {
      "sale.completed": "sales.read",
      "inventory.changed": "inventory.read",
      "refund.posted": "refunds.read",
    } as const;
    return (
      active === true &&
      Object.hasOwn(required, event) &&
      subscriptions.includes(event) &&
      grants.includes(required[event])
    );
  }
}
