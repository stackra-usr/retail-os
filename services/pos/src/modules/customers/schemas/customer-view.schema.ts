/**
 * Stackra file contract:
 * Purpose: One customer as lists read it.
 * Boundary: contact fields and marketing state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One customer row. */
export class CustomerView extends Schema {
  /** Documents the CustomerView customerId declaration in this file. */
  customerId!: string;

  /** Documents the CustomerView name declaration in this file. */
  name!: string;

  /** Documents the CustomerView email declaration in this file. */
  email!: string;

  /** Documents the CustomerView marketing declaration in this file. */
  marketing!: string;

  /** Documents the CustomerView contactable declaration in this file. */
  contactable!: boolean;
}
