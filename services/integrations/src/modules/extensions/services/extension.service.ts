/**
 * Stackra file contract:
 * Purpose: Restrict partner surfaces to explicitly approved sandbox slots.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class ExtensionService extends Service {
  canMount(
    slot: string,
    approvedSlots: readonly string[],
    sandboxed: boolean,
    installationActive: boolean,
  ): boolean {
    return (
      !!slot && sandboxed === true && installationActive === true && approvedSlots.includes(slot)
    );
  }
}
