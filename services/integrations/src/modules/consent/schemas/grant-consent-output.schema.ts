/**
 * Stackra file contract:
 * Purpose: Result of granting consent.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the GrantConsentOutput declaration in this file. */
export class GrantConsentOutput extends Schema {
  /** Documents the GrantConsentOutput consentId declaration in this file. */
  consentId!: string;
}
