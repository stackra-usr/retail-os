/**
 * Stackra file contract:
 * Purpose: Trusted facts used to enroll, switch or resume a till.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
/** Documents the TillFacts declaration in this file. */
export type TillFacts = {
  /** Documents the TillFacts signedIn declaration in this file. */
  signedIn: boolean;
  /** Documents the TillFacts accessAllowed declaration in this file. */
  accessAllowed: boolean;
  /** Documents the TillFacts pinVerified declaration in this file. */
  pinVerified: boolean;
  /** Documents the TillFacts store declaration in this file. */
  store: string;
  /** Documents the TillFacts device declaration in this file. */
  device: { store: string; state: "pending" | "enrolled" | "revoked" };
  /** Documents the TillFacts session declaration in this file. */
  session?: { staffUserId: string; locked: boolean; lastActivityAt: number };
  /** Documents the TillFacts idleMinutes declaration in this file. */
  idleMinutes: number;
  /** Documents the TillFacts now declaration in this file. */
  now: number;
  /** Documents the TillFacts nextStaff declaration in this file. */
  nextStaff: string;
};
