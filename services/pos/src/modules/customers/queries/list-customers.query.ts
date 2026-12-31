/**
 * Stackra file contract:
 * Purpose: List customers and whether marketing contact is allowed.
 * Boundary: signed-in staff.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { CustomerRejectedError } from "#modules/customers/errors/customer-rejected.error";
import type { ListCustomersInput } from "#modules/customers/schemas/list-customers-input.schema";
import { ListCustomersOutput } from "#modules/customers/schemas/list-customers-output.schema";
import { CustomerView } from "#modules/customers/schemas/customer-view.schema";
import type { CustomerRecordService } from "#modules/customers/services/customer-record.service";
import type { CustomerService } from "#modules/customers/services/customer.service";

/** Authenticated customer list. */
export class ListCustomersQuery extends Query({
  key: "customer.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly customers: CustomerRecordService,
    private readonly rules: CustomerService,
  ) {
    super();
  }

  /** Documents the ListCustomersQuery handle declaration in this file. */
  async handle(_input: ListCustomersInput, ctx: QueryContext): Promise<ListCustomersOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw CustomerRejectedError.create();
    const rows = await this.customers.find({});
    return ListCustomersOutput.create({
      customers: rows.map((row) => {
        const marketing =
          row.marketing === "granted" || row.marketing === "withdrawn" ? row.marketing : "unknown";
        return CustomerView.create({
          customerId: row.id,
          name: row.name,
          email: row.email,
          marketing,
          contactable: this.rules.canContact(marketing, row.suppressed),
        });
      }),
    });
  }
}
