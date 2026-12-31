/**
 * Stackra file contract:
 * Purpose: Approve a pending supplier.
 * Boundary: owner only.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { SupplierRejectedError } from "#modules/suppliers/errors/supplier-rejected.error";
import type { ApproveSupplierInput } from "#modules/suppliers/schemas/approve-supplier-input.schema";
import { ApproveSupplierOutput } from "#modules/suppliers/schemas/approve-supplier-output.schema";
import type { SupplierRecordService } from "#modules/suppliers/services/supplier-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Approve one supplier. */
export class ApproveSupplierAction extends Action({
  key: "supplier.approve",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly suppliers: SupplierRecordService,
  ) {
    super();
  }

  /** Documents the ApproveSupplierAction handle declaration in this file. */
  async handle(input: ApproveSupplierInput, ctx: ActionContext): Promise<ApproveSupplierOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    const supplier = await this.suppliers.findOne({ id: input.supplierId });
    if (!supplier || supplier.status === "blocked") throw SupplierRejectedError.create();
    await this.suppliers.update({ id: supplier.id }, { status: "approved" });
    return ApproveSupplierOutput.create({ supplierId: supplier.id, status: "approved" });
  }
}
