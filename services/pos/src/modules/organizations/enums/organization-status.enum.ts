/**
 * Stackra file contract:
 * Purpose: Operating status of an organization.
 * Boundary: status codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Organization operating status. */
export const OrganizationStatus = Enum.of({
  Active: "active",
  Suspended: "suspended",
});

export type OrganizationStatus = Enum.Value<typeof OrganizationStatus>;
