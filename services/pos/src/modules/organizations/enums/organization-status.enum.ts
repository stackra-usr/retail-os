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
  /** Documents the OrganizationStatus Active declaration in this file. */
  Active: "active",
  /** Documents the OrganizationStatus Suspended declaration in this file. */
  Suspended: "suspended",
});

/** Documents the OrganizationStatus declaration in this file. */
export type OrganizationStatus = Enum.Value<typeof OrganizationStatus>;
