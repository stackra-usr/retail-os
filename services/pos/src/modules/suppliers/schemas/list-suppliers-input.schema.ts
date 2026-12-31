/**
 * Stackra file contract:
 * Purpose: Empty input for listing suppliers.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ListSuppliersInput declaration in this file. */
export class ListSuppliersInput extends Schema {}
