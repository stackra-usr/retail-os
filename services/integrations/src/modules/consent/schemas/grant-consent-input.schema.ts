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
  @Int({ min: 0 })
  major!: number;

  @Str({ max: 64 })
  appKey!: string;

  @Str({ max: 200 })
  scopes!: string;

  storeId!: string;
}
