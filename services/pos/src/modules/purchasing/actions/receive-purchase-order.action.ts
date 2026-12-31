/**
 * Stackra file contract:
 * Purpose: Receive units against an open purchase order and increase stock.
 * Boundary: owner or store manager. Delivery cannot exceed outstanding units.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import { PurchaseRejectedError } from "#modules/purchasing/errors/purchase-rejected.error";
import type { ReceivePurchaseOrderInput } from "#modules/purchasing/schemas/receive-purchase-order-input.schema";
import { ReceivePurchaseOrderOutput } from "#modules/purchasing/schemas/receive-purchase-order-output.schema";
import type { PurchaseOrderRecordService } from "#modules/purchasing/services/purchase-order-record.service";
import type { PurchasingService } from "#modules/purchasing/services/purchasing.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Receive one purchase delivery. */
export class ReceivePurchaseOrderAction extends Action({
  key: "purchase.receive",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly orders: PurchaseOrderRecordService,
    private readonly rules: PurchasingService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  /** Documents the ReceivePurchaseOrderAction handle declaration in this file. */
  async handle(
    input: ReceivePurchaseOrderInput,
    ctx: ActionContext,
  ): Promise<ReceivePurchaseOrderOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const order = await this.orders.findOne({ id: input.orderId });
    if (!order || order.state !== "open") throw PurchaseRejectedError.create();
    await this.access.requireStore(ctx.actor, order.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    let remaining: number;
    try {
      remaining = this.rules.remaining(order.ordered, order.received, input.quantity);
    } catch {
      throw PurchaseRejectedError.create();
    }
    const existing = await this.stock.byStoreSku(order.storeId, order.sku);
    if (!existing) {
      await this.stock.insert({
        storeId: order.storeId,
        sku: order.sku,
        onHand: 0,
        version: 0,
      });
    }
    const locked = await this.stock.lockSku(order.storeId, order.sku);
    const next = this.inventory.apply(
      locked.onHand,
      input.quantity,
      locked.version,
      locked.version,
    );
    await this.stock.update({ id: locked.id }, { onHand: next, version: locked.version + 1 });
    await this.movements.insert({
      storeId: order.storeId,
      sku: order.sku,
      delta: input.quantity,
      reason: "purchase",
      saleId: "",
    });
    await this.orders.update(
      { id: order.id },
      { received: order.received + input.quantity, state: remaining === 0 ? "closed" : "open" },
    );
    return ReceivePurchaseOrderOutput.create({ orderId: order.id, remaining });
  }
}
