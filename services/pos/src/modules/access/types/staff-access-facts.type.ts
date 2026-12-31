/**
 * Stackra file contract:
 * Purpose: Trusted facts used to decide store access.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
/** Documents the StaffAccessFacts declaration in this file. */
export type StaffAccessFacts = {
  /** Documents the StaffAccessFacts actorUser declaration in this file. */
  actorUser: string;
  /** Documents the StaffAccessFacts actorOrganization declaration in this file. */
  actorOrganization: string;
  /** Documents the StaffAccessFacts authorizationAvailable declaration in this file. */
  authorizationAvailable: boolean;
  /** Documents the StaffAccessFacts iamAllowed declaration in this file. */
  iamAllowed: boolean;
  /** Documents the StaffAccessFacts staff declaration in this file. */
  staff?:
    | { user: string; organization: string; status: "active" | "disabled"; role: string }
    | undefined;
  /** Documents the StaffAccessFacts grants declaration in this file. */
  grants: readonly {
    user: string;
    organization: string;
    store: string;
    role: string;
    active: boolean;
  }[];
  /** Documents the StaffAccessFacts store declaration in this file. */
  store?: { id: string; organization: string; status: "open" | "closed" | "suspended" } | undefined;
  /** Documents the StaffAccessFacts requestedStore declaration in this file. */
  requestedStore?: string | undefined;
};
