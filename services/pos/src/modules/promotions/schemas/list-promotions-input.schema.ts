/**
 * Stackra file contract:
 * Purpose: Empty input for listing promotions.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ListPromotionsInput declaration in this file. */
export class ListPromotionsInput extends Schema {}
