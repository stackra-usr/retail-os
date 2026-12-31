/**
 * Stackra file contract:
 * Purpose: Require an enrolled device at the current store before switching staff.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the DeviceService declaration in this file. */
export class DeviceService extends Service {
  /** Documents the DeviceService canSwitch declaration in this file. */
  canSwitch(
    store: string,
    device: { store: string; state: "pending" | "enrolled" | "revoked" },
    pinVerified: boolean,
    accessAllowed: boolean,
  ): boolean {
    return (
      !!store &&
      device.store === store &&
      device.state === "enrolled" &&
      pinVerified === true &&
      accessAllowed === true
    );
  }
}
