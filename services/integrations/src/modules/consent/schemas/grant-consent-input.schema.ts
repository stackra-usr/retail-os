/**
 * Stackra file contract:
 * Purpose: Input for granting store-level consent.
 * Boundary: app, store, major and scopes. Tenant comes from the call.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Grant consent for one store. */
export class GrantConsentInput extends Schema {
  /** Documents the GrantConsentInput major declaration in this file. */
  @Int({ min: 0 })
  major!: number;

  /** Documents the GrantConsentInput appKey declaration in this file. */
  @Str({ max: 64 })
  appKey!: string;

  /** Documents the GrantConsentInput scopes declaration in this file. */
  @Str({ max: 200 })
  scopes!: string;

  /** Documents the GrantConsentInput storeId declaration in this file. */
  storeId!: string;
}
