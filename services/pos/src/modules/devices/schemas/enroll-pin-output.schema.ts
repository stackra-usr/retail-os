/**
 * Stackra file contract:
 * Purpose: PIN enrollment acknowledgement.
 * Boundary: no PIN material.
 * Runtime: isomorphic
 * Governing contract: ADR 0361
 */
import { Schema } from "@stackra/validation";

/** Documents the EnrollPinOutput declaration in this file. */
export class EnrollPinOutput extends Schema {
  /** Documents the EnrollPinOutput deviceId declaration in this file. */
  deviceId!: string;

  /** Documents the EnrollPinOutput enrolled declaration in this file. */
  enrolled!: boolean;
}
