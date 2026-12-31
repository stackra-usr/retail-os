/**
 * Stackra file contract:
 * Purpose: Empty input for the authenticated store list.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** List stores for the signed-in staff member. */
export class ListStoresInput extends Schema {}
