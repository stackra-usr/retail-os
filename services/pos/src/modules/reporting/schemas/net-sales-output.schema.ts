/**
 * Stackra file contract:
 * Purpose: Net sales of one store in minor units.
 * Boundary: posted sales minus refunds.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the NetSalesOutput declaration in this file. */
export class NetSalesOutput extends Schema {
  /** Documents the NetSalesOutput netMinor declaration in this file. */
  @Int
  netMinor!: number;

  /** Documents the NetSalesOutput currency declaration in this file. */
  currency!: string;
}
