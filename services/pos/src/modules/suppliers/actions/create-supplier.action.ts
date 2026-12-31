/**
 * Stackra file contract:
 * Purpose: Create a pending supplier.
 * Boundary: owner only.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { CreateSupplierInput } from "#modules/suppliers/schemas/create-supplier-input.schema";
import { CreateSupplierOutput } from "#modules/suppliers/schemas/create-supplier-output.schema";
import type { SupplierRecordService } from "#modules/suppliers/services/supplier-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Create one supplier. */
export class CreateSupplierAction extends Action({
  key: "supplier.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly suppliers: SupplierRecordService,
  ) {
    super();
  }

  /** Documents the CreateSupplierAction handle declaration in this file. */
  async handle(input: CreateSupplierInput, ctx: ActionContext): Promise<CreateSupplierOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    const supplier = await this.suppliers.insert({ name: input.name, status: "pending" });
    return CreateSupplierOutput.create({ supplierId: supplier.id });
  }
}
