/**
 * Stackra file contract:
 * Purpose: Refund a cash sale, tracking money and restocked units separately.
 * Boundary: remaining tender and remaining units. Live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import { ReturnRejectedError } from "#modules/returns/errors/return-rejected.error";
import type { RefundSaleInput } from "#modules/returns/schemas/refund-sale-input.schema";
import { RefundSaleOutput } from "#modules/returns/schemas/refund-sale-output.schema";
import type { ReturnService } from "#modules/returns/services/return.service";
import type { SaleReturnRecordService } from "#modules/returns/services/sale-return-record.service";
import type { SaleLineRecordService } from "#modules/sales/services/sale-line-record.service";
import type { SaleRecordService } from "#modules/sales/services/sale-record.service";
import type { DrawerMovementRecordService } from "#modules/shifts/services/drawer-movement-record.service";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Refund one sale. */
export class RefundSaleAction extends Action({
  key: "sale_return.refund",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly sales: SaleRecordService,
    private readonly lines: SaleLineRecordService,
    private readonly returns: SaleReturnRecordService,
    private readonly limits: ReturnService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly inventory: InventoryService,
    private readonly shifts: ShiftRecordService,
    private readonly drawer: DrawerMovementRecordService,
  ) {
    super();
  }

  /** Documents the RefundSaleAction handle declaration in this file. */
  async handle(input: RefundSaleInput, ctx: ActionContext): Promise<RefundSaleOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (
      !member ||
      member.status !== "active" ||
      (member.role !== "owner" && member.role !== "store_manager")
    ) {
      throw AccessDeniedError.create();
    }
    const sale = await this.sales.findOne({ id: input.saleId });
    if (!sale) throw ReturnRejectedError.create();
    await this.access.requireStore(ctx.actor, sale.storeId);
    const sold = await this.lines.forSale(sale.id);
    const prior = await this.returns.forSale(sale.id);
    const soldUnits = sold.reduce((sum, line) => sum + line.quantity, 0);
    const restocked = prior.reduce((sum, row) => sum + row.unitsRestocked, 0);
    const refunded = prior.reduce((sum, row) => sum + row.refundMinor, 0);
    if (
      !this.limits.withinLimit(
        input.unitsRestocked,
        soldUnits - restocked,
        input.refundMinor,
        sale.totalMinor - refunded,
      )
    ) {
      throw ReturnRejectedError.create();
    }
    if (input.unitsRestocked > 0) {
      const line = sold.find((item) => item.sku === input.sku);
      if (!line || input.unitsRestocked > line.quantity) throw ReturnRejectedError.create();
      const level = await this.stock.lockSku(sale.storeId, input.sku);
      const next = this.inventory.apply(
        level.onHand,
        input.unitsRestocked,
        level.version,
        level.version,
      );
      await this.stock.update({ id: level.id }, { onHand: next, version: level.version + 1 });
      await this.movements.insert({
        storeId: sale.storeId,
        sku: input.sku,
        delta: input.unitsRestocked,
        reason: "refund",
        saleId: sale.id,
      });
    }
    const recorded = await this.returns.insert({
      saleId: sale.id,
      unitsRestocked: input.unitsRestocked,
      refundMinor: input.refundMinor,
    });
    if (input.refundMinor > 0) {
      const shift = await this.shifts.lockShift(sale.shiftId);
      await this.drawer.insert({
        shiftId: shift.id,
        kind: "refund",
        amountMinor: -input.refundMinor,
      });
      await this.shifts.update(
        { id: shift.id },
        { expectedMinor: shift.expectedMinor - input.refundMinor },
      );
    }
    return RefundSaleOutput.create({ returnId: recorded.id });
  }
}
