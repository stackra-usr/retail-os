/**
 * Stackra file contract:
 * Purpose: Receive units of one SKU at one store and append a stock movement.
 * Boundary: owner or store manager. Negative stock is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { StockRejectedError } from "#modules/inventory/errors/stock-rejected.error";
import type { ReceiveStockInput } from "#modules/inventory/schemas/receive-stock-input.schema";
import { ReceiveStockOutput } from "#modules/inventory/schemas/receive-stock-output.schema";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Receive stock at one store. */
export class ReceiveStockAction extends Action({
  key: "stock.receive",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  /** Documents the ReceiveStockAction handle declaration in this file. */
  async handle(input: ReceiveStockInput, ctx: ActionContext): Promise<ReceiveStockOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    const existing = await this.stock.byStoreSku(input.storeId, input.sku);
    if (!existing) {
      await this.stock.insert({
        storeId: input.storeId,
        sku: input.sku,
        onHand: 0,
        version: 0,
      });
    }
    const locked = await this.stock.lockSku(input.storeId, input.sku);
    let next: number;
    try {
      next = this.inventory.apply(locked.onHand, input.quantity, locked.version, locked.version);
    } catch {
      throw StockRejectedError.create();
    }
    await this.stock.update({ id: locked.id }, { onHand: next, version: locked.version + 1 });
    await this.movements.insert({
      storeId: input.storeId,
      sku: input.sku,
      delta: input.quantity,
      reason: "receive",
      saleId: "",
    });
    return ReceiveStockOutput.create({ sku: input.sku, onHand: next });
  }
}
