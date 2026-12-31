/**
 * Stackra file contract:
 * Purpose: Create a purchase order against an approved supplier.
 * Boundary: owner or store manager. Live store grant required.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { PurchaseRejectedError } from "#modules/purchasing/errors/purchase-rejected.error";
import type { CreatePurchaseOrderInput } from "#modules/purchasing/schemas/create-purchase-order-input.schema";
import { CreatePurchaseOrderOutput } from "#modules/purchasing/schemas/create-purchase-order-output.schema";
import type { PurchaseOrderRecordService } from "#modules/purchasing/services/purchase-order-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import type { SupplierRecordService } from "#modules/suppliers/services/supplier-record.service";
import type { SupplierService } from "#modules/suppliers/services/supplier.service";

/** Create one purchase order. */
export class CreatePurchaseOrderAction extends Action({
  key: "purchase.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly suppliers: SupplierRecordService,
    private readonly rules: SupplierService,
    private readonly orders: PurchaseOrderRecordService,
  ) {
    super();
  }

  /** Documents the CreatePurchaseOrderAction handle declaration in this file. */
  async handle(
    input: CreatePurchaseOrderInput,
    ctx: ActionContext,
  ): Promise<CreatePurchaseOrderOutput> {
    if (ctx.actor.kind !== ActorKind.User || !ctx.actor.scopeId) throw AccessDeniedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    const supplier = await this.suppliers.findOne({ id: input.supplierId });
    if (
      !supplier ||
      !this.rules.canOrder(ctx.actor.scopeId, {
        organization: supplier.tenantId,
        status:
          supplier.status === "approved" || supplier.status === "blocked"
            ? supplier.status
            : "pending",
      })
    ) {
      throw PurchaseRejectedError.create();
    }
    const order = await this.orders.insert({
      supplierId: input.supplierId,
      storeId: input.storeId,
      sku: input.sku,
      ordered: input.ordered,
      received: 0,
      state: "open",
    });
    return CreatePurchaseOrderOutput.create({ orderId: order.id });
  }
}
