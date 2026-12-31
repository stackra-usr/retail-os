/**
 * Stackra file contract:
 * Purpose: Result of binding a connection.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the BindConnectionOutput declaration in this file. */
export class BindConnectionOutput extends Schema {
  /** Documents the BindConnectionOutput connectionId declaration in this file. */
  connectionId!: string;
}
