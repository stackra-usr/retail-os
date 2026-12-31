/**
 * Stackra file contract:
 * Purpose: Require an approved supplier for the buying organization.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the SupplierService declaration in this file. */
export class SupplierService extends Service {
  /** Documents the SupplierService canOrder declaration in this file. */
  canOrder(
    organization: string,
    supplier: { organization: string; status: "pending" | "approved" | "blocked" },
  ): boolean {
    return (
      !!organization && supplier.organization === organization && supplier.status === "approved"
    );
  }
}
