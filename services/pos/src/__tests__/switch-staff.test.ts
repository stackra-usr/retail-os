/**
 * Stackra file contract:
 * Purpose: Verify PIN ownership before changing a shared till session.
 * Boundary: simulated records and real switch policy.
 * Runtime: node (vitest)
 * Governing contract: ADR 0361
 */
import { ActorKind } from "@stackra/contracts";
import { describe, expect, it } from "@stackra/testing";
import { SwitchStaffAction } from "#modules/devices/actions/switch-staff.action";
import { TillAccessService } from "#modules/devices/services/till-access.service";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";

describe("shared till switch", () => {
  for (const [label, hash, allowed] of [
    ["missing", null, false],
    ["wrong PIN", sha256Hex("usr_b:1235"), false],
    ["other staff", sha256Hex("usr_a:1234"), false],
    ["correct", sha256Hex("usr_b:1234"), true],
  ] as const) {
    it(label, async () => {
      const session = {
        id: "session",
        staffUserId: "usr_a",
        locked: true,
        lastActivityAt: new Date(),
      };
      const action = new SwitchStaffAction(
        { decide: async () => ({ allowed: true }) } as never,
        new TillAccessService(),
        {
          findOneOrFail: async () => ({
            id: "dev_a",
            storeId: "sto_a",
            state: "enrolled",
            secretHash: sha256Hex("secret"),
          }),
        } as never,
        {
          lockByDevice: async () => session,
          update: async (_: unknown, patch: object) => Object.assign(session, patch),
        } as never,
        { byUser: async () => ({ userId: "usr_b", status: "active" }) } as never,
        {
          byUser: async (id: string) => (hash && id === "usr_b" ? { pinHash: hash } : null),
        } as never,
      );
      const result = action.handle(
        { deviceId: "dev_a", secret: "secret", staffUserId: "usr_b", pin: "1234" } as never,
        { actor: { kind: ActorKind.User, id: "usr_a" } } as never,
      );
      if (allowed) await result;
      else await expect(result).rejects.toThrow();
      expect(session.staffUserId).toBe(allowed ? "usr_b" : "usr_a");
      expect(session.locked).toBe(!allowed);
    });
  }
});
