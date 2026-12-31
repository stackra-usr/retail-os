/**
 * Stackra file contract:
 * Purpose: Limit marketing contact to current explicit consent.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class CustomerService extends Service {
  canContact(status: "granted" | "withdrawn" | "unknown", suppressed: boolean): boolean {
    return status === "granted" && suppressed === false;
  }
}
