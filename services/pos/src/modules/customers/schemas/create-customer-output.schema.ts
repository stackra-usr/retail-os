/**
 * Stackra file contract:
 * Purpose: Result of creating a customer.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreateCustomerOutput declaration in this file. */
export class CreateCustomerOutput extends Schema {
  /** Documents the CreateCustomerOutput customerId declaration in this file. */
  customerId!: string;
}
