/**
 * Stackra file contract:
 * Purpose: Enroll, switch, lock and resume a shared till from verified facts.
 * Boundary: enrollment requires individual sign-in. A revoked device cannot resume.
 * Runtime: isomorphic
 * Governing contract: ADR 0361
 */
import { Service } from "@stackra/container";
import type { TillFacts } from "#modules/devices/types/till-facts.type";

/** Shared-till rules on trusted server facts. */
export class TillAccessService extends Service {
  /** A till enrolls only after an individually signed-in staff member is authorized for the store. */
  canEnroll(facts: Pick<TillFacts, "signedIn" | "accessAllowed" | "store" | "device">): boolean {
    return (
      facts.signedIn === true &&
      facts.accessAllowed === true &&
      !!facts.store &&
      facts.device.store === facts.store &&
      facts.device.state !== "revoked"
    );
  }

  /** Idle lock: no activity for `idleMinutes` locks the till. */
  isIdleLocked(
    session: { locked: boolean; lastActivityAt: number },
    idleMinutes: number,
    now: number,
  ): boolean {
    if (session.locked) return true;
    if (idleMinutes <= 0) return false;
    return now - session.lastActivityAt >= idleMinutes * 60_000;
  }

  /** Explicit switch after PIN, enrollment and live access. Clears the previous staff context. */
  switchTo(
    facts: TillFacts,
  ): { staffUserId: string; locked: false; clearedPrevious: boolean } | undefined {
    if (facts.device.state === "revoked") return undefined;
    if (
      facts.signedIn !== true ||
      facts.accessAllowed !== true ||
      facts.pinVerified !== true ||
      facts.device.state !== "enrolled" ||
      facts.device.store !== facts.store ||
      !facts.nextStaff
    ) {
      return undefined;
    }
    const previous = facts.session?.staffUserId ?? "";
    return {
      staffUserId: facts.nextStaff,
      locked: false,
      clearedPrevious: previous !== "" && previous !== facts.nextStaff,
    };
  }

  /** Resume is refused for a revoked device, a locked till, or a different staff member. */
  canResume(facts: TillFacts): boolean {
    if (!facts.session) return false;
    if (facts.device.state !== "enrolled") return false;
    if (this.isIdleLocked(facts.session, facts.idleMinutes, facts.now)) return false;
    return (
      facts.accessAllowed === true &&
      facts.session.staffUserId === facts.nextStaff &&
      facts.session.locked === false
    );
  }
}
