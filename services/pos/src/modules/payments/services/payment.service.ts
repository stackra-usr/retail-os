/**
 * Stackra file contract:
 * Purpose: Prevent a second charge when the previous attempt has an ambiguous result.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the PaymentService declaration in this file. */
export class PaymentService extends Service {
  /** Documents the PaymentService next declaration in this file. */
  next(
    state: "new" | "pending" | "unknown" | "captured" | "declined",
  ): "submit" | "receipt" | "new_attempt_required" | "reconcile" {
    switch (state) {
      case "new": {
        return "submit";
      }
      case "captured": {
        return "receipt";
      }
      case "declined": {
        return "new_attempt_required";
      }
      default: {
        return "reconcile";
      }
    }
  }
}
