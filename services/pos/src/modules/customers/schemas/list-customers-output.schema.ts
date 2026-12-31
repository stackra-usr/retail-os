/**
 * Stackra file contract:
 * Purpose: Customer list.
 * Boundary: customers of the running tenant.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { CustomerView } from "#modules/customers/schemas/customer-view.schema";

/** Documents the ListCustomersOutput declaration in this file. */
export class ListCustomersOutput extends Schema {
  /** Documents the ListCustomersOutput customers declaration in this file. */
  customers!: CustomerView[];
}
