/**
 * Stackra file contract:
 * Purpose: PIN enrollment acknowledgement.
 * Boundary: no PIN material.
 * Runtime: isomorphic
 * Governing contract: ADR 0361
 */
import { Schema } from "@stackra/validation";

/** PIN enrolled. */
export class EnrollPinOutput extends Schema {
  deviceId!: string;

  enrolled!: boolean;
}
