/**
 * Stackra file contract:
 * Purpose: Create a customer record.
 * Boundary: owner or store manager. Duplicate email is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { CustomerRejectedError } from "#modules/customers/errors/customer-rejected.error";
import type { CreateCustomerInput } from "#modules/customers/schemas/create-customer-input.schema";
import { CreateCustomerOutput } from "#modules/customers/schemas/create-customer-output.schema";
import type { CustomerRecordService } from "#modules/customers/services/customer-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Create one customer. */
export class CreateCustomerAction extends Action({
  key: "customer.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly customers: CustomerRecordService,
  ) {
    super();
  }

  /** Documents the CreateCustomerAction handle declaration in this file. */
  async handle(input: CreateCustomerInput, ctx: ActionContext): Promise<CreateCustomerOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    if (await this.customers.byEmail(input.email)) throw CustomerRejectedError.create();
    const marketing =
      input.marketing === "granted" || input.marketing === "withdrawn"
        ? input.marketing
        : "unknown";
    const customer = await this.customers.insert({
      name: input.name,
      email: input.email,
      marketing,
      suppressed: false,
    });
    return CreateCustomerOutput.create({ customerId: customer.id });
  }
}
