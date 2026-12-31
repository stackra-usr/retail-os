/**
 * Stackra file contract:
 * Purpose: Input for creating a customer.
 * Boundary: name, email and marketing consent. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Create one customer. */
export class CreateCustomerInput extends Schema {
  /** Documents the CreateCustomerInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Documents the CreateCustomerInput email declaration in this file. */
  @Str({ max: 200 })
  email!: string;

  /** Documents the CreateCustomerInput marketing declaration in this file. */
  marketing = "unknown";
}
