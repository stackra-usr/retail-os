/**
 * Stackra file contract:
 * Purpose: Empty input for the selected-store read.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Read the selected store. */
export class SelectedStoreInput extends Schema {}
