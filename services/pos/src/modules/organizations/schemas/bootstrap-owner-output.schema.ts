/**
 * Stackra file contract:
 * Purpose: Result of the first-owner bootstrap.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Bootstrapped organization, store and owner. */
export class BootstrapOwnerOutput extends Schema {
  organizationId!: string;

  storeId!: string;

  staffId!: string;
}
