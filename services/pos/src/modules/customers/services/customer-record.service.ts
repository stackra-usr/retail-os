/**
 * Stackra file contract:
 * Purpose: Read and write customers.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Customer } from "#modules/customers/models/customer.model";

/** Customer rows of the running tenant. */
export class CustomerRecordService extends CrudService<Customer> {
  /** Customer for an email. */
  byEmail(email: string): Promise<Customer | null> {
    return this.findOne({ email });
  }
}
