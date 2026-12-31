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
  /** Documents the BootstrapOwnerOutput organizationId declaration in this file. */
  organizationId!: string;

  /** Documents the BootstrapOwnerOutput storeId declaration in this file. */
  storeId!: string;

  /** Documents the BootstrapOwnerOutput staffId declaration in this file. */
  staffId!: string;
}
