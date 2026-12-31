/**
 * Stackra file contract:
 * Purpose: Input for the audited first-owner bootstrap.
 * Boundary: organization and store names only. Actor, email and tenant come from the verified session.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Bootstrap the first owner of the current tenant. */
export class BootstrapOwnerInput extends Schema {
  /** Documents the BootstrapOwnerInput organizationName declaration in this file. */
  @Str({ max: 120 })
  organizationName!: string;

  /** Documents the BootstrapOwnerInput storeName declaration in this file. */
  @Str({ max: 120 })
  storeName!: string;

  /** Verified issuer of the signed-in owner. */
  @Str({ max: 200 })
  issuer!: string;

  /** Verified subject of the signed-in owner. */
  @Str({ max: 200 })
  subject!: string;

  /** Verified email of the signed-in owner. */
  @Str({ max: 200 })
  email!: string;
}
