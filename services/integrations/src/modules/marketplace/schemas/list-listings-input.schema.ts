/**
 * Stackra file contract:
 * Purpose: Input for listing published marketplace apps.
 * Boundary: shelf only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** List published listings. */
export class ListListingsInput extends Schema {
  /** Documents the ListListingsInput shelf declaration in this file. */
  @Str({ max: 16 })
  shelf = "app";
}
