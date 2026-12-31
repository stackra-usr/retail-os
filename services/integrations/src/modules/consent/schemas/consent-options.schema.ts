/**
 * Stackra file contract:
 * Purpose: Allowed partner scopes for the first bookkeeping connector.
 * Boundary: business values live here as settings.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** First partner scope policy. */
export class ConsentOptions extends Schema {
  /** Comma-separated scopes a merchant may grant. */
  @Str({ max: 200 })
  allowedScopes = "inventory.read,refunds.read,sales.read";
}
