/**
 * Stackra file contract:
 * Purpose: Public store view.
 * Boundary: no tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One store the caller may see. */
export class StoreView extends Schema {
  id!: string;

  name!: string;

  status!: string;
}
