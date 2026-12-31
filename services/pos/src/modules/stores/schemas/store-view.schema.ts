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
  /** Documents the StoreView id declaration in this file. */
  id!: string;

  /** Documents the StoreView name declaration in this file. */
  name!: string;

  /** Documents the StoreView status declaration in this file. */
  status!: string;
}
