/**
 * Stackra file contract:
 * Purpose: Trusted facts used to enroll, switch or resume a till.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
export type TillFacts = {
  signedIn: boolean;
  accessAllowed: boolean;
  pinVerified: boolean;
  store: string;
  device: { store: string; state: "pending" | "enrolled" | "revoked" };
  session?: { staffUserId: string; locked: boolean; lastActivityAt: number };
  idleMinutes: number;
  now: number;
  nextStaff: string;
};
