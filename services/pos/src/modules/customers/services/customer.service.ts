/**
 * Stackra file contract:
 * Purpose: Limit marketing contact to current explicit consent.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the CustomerService declaration in this file. */
export class CustomerService extends Service {
  /** Documents the CustomerService canContact declaration in this file. */
  canContact(status: "granted" | "withdrawn" | "unknown", suppressed: boolean): boolean {
    return status === "granted" && suppressed === false;
  }
}
