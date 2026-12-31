/**
 * Stackra file contract:
 * Purpose: Allow a payment only against the current cashier and open drawer.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class ShiftService extends Service {
  canTakePayment(
    shift: { cashier: string; device: string; state: "open" | "closing" | "review" | "closed" },
    cashier: string,
    device: string,
  ): boolean {
    return (
      !!device &&
      !!cashier &&
      shift.state === "open" &&
      shift.cashier === cashier &&
      shift.device === device
    );
  }
}
