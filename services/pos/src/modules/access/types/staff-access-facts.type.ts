/**
 * Stackra file contract:
 * Purpose: Trusted facts used to decide store access.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
export type StaffAccessFacts = {
  actorUser: string;
  actorOrganization: string;
  authorizationAvailable: boolean;
  iamAllowed: boolean;
  staff?:
    | { user: string; organization: string; status: "active" | "disabled"; role: string }
    | undefined;
  grants: readonly {
    user: string;
    organization: string;
    store: string;
    role: string;
    active: boolean;
  }[];
  store?: { id: string; organization: string; status: "open" | "closed" | "suspended" } | undefined;
  requestedStore?: string | undefined;
};
