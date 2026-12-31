/**
 * Stackra file contract:
 * Purpose: Empty input for listing installations.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ListInstallationsInput declaration in this file. */
export class ListInstallationsInput extends Schema {}
