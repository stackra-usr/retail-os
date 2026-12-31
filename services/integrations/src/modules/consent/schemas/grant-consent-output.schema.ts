/**
 * Stackra file contract:
 * Purpose: Result of granting consent.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Granted consent. */
export class GrantConsentOutput extends Schema {
  consentId!: string;
}
