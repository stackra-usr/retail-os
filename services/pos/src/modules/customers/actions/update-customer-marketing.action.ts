/**
 * Stackra file contract:
 * Purpose: Update a customer's marketing consent.
 * Boundary: owner or store manager. Unknown values are stored as unknown.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { CustomerRejectedError } from "#modules/customers/errors/customer-rejected.error";
import type { UpdateCustomerMarketingInput } from "#modules/customers/schemas/update-customer-marketing-input.schema";
import { UpdateCustomerMarketingOutput } from "#modules/customers/schemas/update-customer-marketing-output.schema";
import type { CustomerRecordService } from "#modules/customers/services/customer-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Update marketing consent. */
export class UpdateCustomerMarketingAction extends Action({
  key: "customer.update",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly customers: CustomerRecordService,
  ) {
    super();
  }

  /** Documents the UpdateCustomerMarketingAction handle declaration in this file. */
  async handle(
    input: UpdateCustomerMarketingInput,
    ctx: ActionContext,
  ): Promise<UpdateCustomerMarketingOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    const customer = await this.customers.byId(input.customerId);
    if (!customer) throw CustomerRejectedError.create();
    const marketing =
      input.marketing === "granted" || input.marketing === "withdrawn"
        ? input.marketing
        : "unknown";
    await this.customers.update({ id: customer.id }, { marketing });
    return UpdateCustomerMarketingOutput.create({ customerId: customer.id, marketing });
  }
}
