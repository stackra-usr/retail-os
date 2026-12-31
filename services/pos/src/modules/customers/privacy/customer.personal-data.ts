/**
 * Stackra file contract:
 * Purpose: Personal data held on a customer.
 * Boundary: declaration only.
 * Runtime: isomorphic
 * Governing contract: ADR 0189
 */
import { PersonalData } from "@stackra/privacy";
import { ErasureMethod } from "@stackra/privacy/contracts";
import { Customer } from "#modules/customers/models/customer.model";

/** Customer email and name are shredded on erasure. */
export class CustomerPersonalData extends PersonalData({
  model: () => Customer,
  subject: "id",
  fields: { email: ErasureMethod.Delete, name: ErasureMethod.Delete },
}) {}
