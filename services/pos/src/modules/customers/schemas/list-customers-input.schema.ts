/**
 * Stackra file contract:
 * Purpose: Empty input for listing customers.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ListCustomersInput declaration in this file. */
export class ListCustomersInput extends Schema {}
