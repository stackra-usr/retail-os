/**
 * Stackra file contract:
 * Purpose: Commit a cash sale, stock, drawer, receipt, audit and outbox in one transaction.
 * Boundary: live grant, open shift and locked stock. Print happens after commit.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, mintPublicId } from "@stackra/contracts";
import { MessageKind, type OutboxDriver } from "@stackra/outbox/contracts";
import type { CheckoutConfig } from "#config/checkout.config";
import type { ProductRecordService } from "#modules/catalog/services/product-record.service";
import type { CustomerRecordService } from "#modules/customers/services/customer-record.service";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { LoyaltyAccountRecordService } from "#modules/loyalty/services/loyalty-account-record.service";
import type { TenderRecordService } from "#modules/payments/services/tender-record.service";
import type { PromotionRecordService } from "#modules/promotions/services/promotion-record.service";
import type { PromotionService } from "#modules/promotions/services/promotion.service";
import { printAfterCommit } from "#modules/receipts/functions/print-after-commit.function";
import type { ReceiptCounterRecordService } from "#modules/receipts/services/receipt-counter-record.service";
import type { ReceiptRecordService } from "#modules/receipts/services/receipt-record.service";
import type { ReceiptService } from "#modules/receipts/services/receipt.service";
import { SaleConflictError } from "#modules/sales/errors/sale-conflict.error";
import { SaleRejectedError } from "#modules/sales/errors/sale-rejected.error";
import type { FinalizeCashSaleInput } from "#modules/sales/schemas/finalize-cash-sale-input.schema";
import { FinalizeCashSaleOutput } from "#modules/sales/schemas/finalize-cash-sale-output.schema";
import type { CashCheckoutService } from "#modules/sales/services/cash-checkout.service";
import type { SaleAuditRecordService } from "#modules/sales/services/sale-audit-record.service";
import type { SaleLineRecordService } from "#modules/sales/services/sale-line-record.service";
import type { SaleRecordService } from "#modules/sales/services/sale-record.service";
import { shiftState } from "#modules/shifts/functions/shift-state.function";
import type { DrawerMovementRecordService } from "#modules/shifts/services/drawer-movement-record.service";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Finalize one cash sale. */
export class FinalizeCashSaleAction extends Action({
  key: "sale.finalize",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
    private readonly shifts: ShiftRecordService,
    private readonly products: ProductRecordService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly sales: SaleRecordService,
    private readonly lines: SaleLineRecordService,
    private readonly tenders: TenderRecordService,
    private readonly drawer: DrawerMovementRecordService,
    private readonly receipts: ReceiptRecordService,
    private readonly counters: ReceiptCounterRecordService,
    private readonly numbers: ReceiptService,
    private readonly audits: SaleAuditRecordService,
    private readonly outbox: OutboxDriver,
    private readonly checkout: CashCheckoutService,
    private readonly settings: CheckoutConfig,
    private readonly promotions: PromotionRecordService,
    private readonly promotionRules: PromotionService,
    private readonly customers: CustomerRecordService,
    private readonly loyalty: LoyaltyAccountRecordService,
  ) {
    super();
  }

  /** Documents the FinalizeCashSaleAction handle declaration in this file. */
  async handle(input: FinalizeCashSaleInput, ctx: ActionContext): Promise<FinalizeCashSaleOutput> {
    if (ctx.actor.kind !== ActorKind.User || !ctx.idempotencyKey) throw SaleRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const device = await this.devices.findOne({ id: input.deviceId });
    if (!device || device.state !== "enrolled" || device.storeId !== input.storeId) {
      throw SaleRejectedError.create();
    }
    const session = await this.sessions.findOne({ deviceId: device.id });
    if (!session || session.locked || session.staffUserId !== ctx.actor.id) {
      throw SaleRejectedError.create();
    }
    const shift = await this.shifts.lockShift(input.shiftId);
    if (shift.storeId !== input.storeId || shift.deviceId !== input.deviceId) {
      throw SaleRejectedError.create();
    }
    const promotionCode = input.promotionCode.trim();
    const customerId = input.customerId.trim();
    let discountMinor = 0;
    if (promotionCode) {
      const promotion = await this.promotions.byCode(promotionCode);
      if (
        !promotion ||
        !promotion.active ||
        !this.promotionRules.active(promotion.startsAt, promotion.endsAt, Date.now())
      ) {
        throw SaleRejectedError.create();
      }
      discountMinor = promotion.discountMinor;
    }
    if (customerId) {
      const customer = await this.customers.byId(customerId as never);
      if (!customer) throw SaleRejectedError.create();
    }
    const prior = await this.sales.byRequestKey(ctx.idempotencyKey);
    const lines = input.lines.map((line) => ({ sku: line.sku, quantity: line.quantity }));
    const skuList = [...new Set(lines.map((line) => line.sku))].toSorted((a, b) =>
      a.localeCompare(b),
    );
    const products = new Map<string, { price: number; taxBps: number; active: boolean }>();
    const stock = new Map<string, { onHand: number; version: number }>();
    for (const sku of skuList) {
      const product = await this.products.bySku(sku);
      if (product) {
        products.set(sku, {
          price: product.priceMinor,
          taxBps: product.taxBps,
          active: product.active,
        });
      }
      const current = await this.stock.byStoreSku(input.storeId, sku);
      if (!current) throw SaleRejectedError.create();
      const level = await this.stock.lockSku(input.storeId, sku);
      stock.set(sku, { onHand: level.onHand, version: level.version });
    }
    let planned;
    try {
      planned = this.checkout.plan({
        storeId: input.storeId,
        shiftId: input.shiftId,
        deviceId: input.deviceId,
        cashierUserId: ctx.actor.id,
        requestKey: ctx.idempotencyKey,
        tenderMinor: input.tenderMinor,
        lines,
        promotionCode,
        customerId,
        discountMinor,
        shift: {
          cashier: shift.cashierUserId,
          device: shift.deviceId,
          state: shiftState(shift.state),
        },
        products,
        stock,
        prior: prior ? { fingerprint: prior.fingerprint, receiptId: prior.receiptId } : undefined,
      });
    } catch (error) {
      if (error instanceof Error && error.message === "sale_conflict") {
        throw SaleConflictError.create();
      }
      throw SaleRejectedError.create();
    }
    if (planned.kind === "replay") {
      if (!prior) throw SaleRejectedError.create();
      const receipt = await this.receipts.bySale(prior.id);
      if (!receipt) throw SaleRejectedError.create();
      const print = printAfterCommit(true, input.printerOk);
      return FinalizeCashSaleOutput.create({
        saleId: prior.id,
        receiptNumber: receipt.number,
        totalMinor: prior.totalMinor,
        changeMinor: input.tenderMinor - prior.totalMinor,
        replayed: true,
        reprint: print.reprint || receipt.printFailed,
        discountMinor: prior.discountMinor,
        loyaltyPoints: 0,
      });
    }
    const sale = await this.sales.insert({
      requestKey: ctx.idempotencyKey,
      fingerprint: planned.plan.fingerprint,
      totalMinor: planned.plan.total,
      taxMinor: planned.plan.tax,
      storeId: input.storeId,
      shiftId: input.shiftId,
      deviceId: input.deviceId,
      cashierUserId: ctx.actor.id,
      receiptId: "",
      customerId,
      promotionCode,
      discountMinor: planned.plan.discountMinor,
      state: "finalized",
    });
    for (const item of planned.plan.items) {
      await this.lines.insert({
        saleId: sale.id,
        sku: item.sku,
        quantity: item.quantity,
        priceMinor: item.price,
        amountMinor: item.amount,
        taxMinor: item.tax,
      });
    }
    await this.tenders.insert({
      saleId: sale.id,
      method: "cash",
      amountMinor: planned.plan.tender,
      changeMinor: planned.plan.change,
    });
    for (const row of planned.plan.stock) {
      const level = await this.stock.lockSku(input.storeId, row.sku);
      await this.stock.update({ id: level.id }, { onHand: row.next, version: row.version });
      await this.movements.insert({
        storeId: input.storeId,
        sku: row.sku,
        delta: row.next - level.onHand,
        reason: "sale",
        saleId: sale.id,
      });
    }
    await this.drawer.insert({
      shiftId: shift.id,
      kind: "sale",
      amountMinor: planned.plan.total,
    });
    await this.shifts.update(
      { id: shift.id },
      { expectedMinor: shift.expectedMinor + planned.plan.total },
    );
    let counter = await this.counters.current();
    if (!counter) counter = await this.counters.insert({ lastSequence: 0 });
    counter = await this.counters.lockCounter(counter.id);
    const sequence = counter.lastSequence + 1;
    await this.counters.update({ id: counter.id }, { lastSequence: sequence });
    const number = this.numbers.number(this.settings.receiptPrefix, sequence);
    const print = printAfterCommit(true, input.printerOk);
    const receipt = await this.receipts.insert({
      saleId: sale.id,
      storeId: input.storeId,
      number,
      printFailed: print.reprint,
    });
    await this.sales.update({ id: sale.id }, { receiptId: receipt.id });
    let loyaltyPoints = 0;
    if (customerId) {
      const earned = Math.floor(planned.plan.total / this.settings.loyaltyMinorPerPoint);
      if (earned > 0) {
        let account = await this.loyalty.byCustomer(customerId as never);
        if (!account) {
          account = await this.loyalty.insert({ customerId: customerId as never, points: 0 });
        }
        const points = account.points + earned;
        if (!Number.isSafeInteger(points)) throw SaleRejectedError.create();
        await this.loyalty.update({ id: account.id }, { points });
        loyaltyPoints = earned;
      }
    }
    await this.audits.insert({
      saleId: sale.id,
      actorUserId: ctx.actor.id,
      actionKey: "sale.finalize",
    });
    const occurredAt = new Date();
    await this.outbox.write([
      {
        id: mintPublicId("evt", occurredAt.getTime()),
        kind: MessageKind.Event,
        type: "pos.sale.completed.v1",
        data: {
          saleId: sale.id,
          storeId: input.storeId,
          receiptId: receipt.id,
          totalMinor: planned.plan.total,
        },
        meta: {
          actor: ctx.actor,
          correlationId: ctx.idempotencyKey,
        },
        occurredAt,
        attempts: 0,
        availableAt: occurredAt,
      },
    ]);
    ctx.audit({ saleId: sale.id, receiptId: receipt.id });
    return FinalizeCashSaleOutput.create({
      saleId: sale.id,
      receiptNumber: receipt.number,
      totalMinor: planned.plan.total,
      changeMinor: planned.plan.change,
      replayed: false,
      reprint: print.reprint,
      discountMinor: planned.plan.discountMinor,
      loyaltyPoints,
    });
  }
}
