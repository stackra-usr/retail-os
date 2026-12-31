/**
 * Stackra file contract:
 * Purpose: Move stock between two stores the caller may enter.
 * Boundary: live grants on both stores. Negative stock is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { TransferRejectedError } from "#modules/transfers/errors/transfer-rejected.error";
import type { CreateTransferInput } from "#modules/transfers/schemas/create-transfer-input.schema";
import { CreateTransferOutput } from "#modules/transfers/schemas/create-transfer-output.schema";
import type { StockTransferRecordService } from "#modules/transfers/services/stock-transfer-record.service";
import type { TransferService } from "#modules/transfers/services/transfer.service";

/** Post one stock transfer. */
export class CreateTransferAction extends Action({
  key: "transfer.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly rules: TransferService,
    private readonly transfers: StockTransferRecordService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  /** Documents the CreateTransferAction handle declaration in this file. */
  async handle(input: CreateTransferInput, ctx: ActionContext): Promise<CreateTransferOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw TransferRejectedError.create();
    const allowed = await this.access.listStores(ctx.actor);
    if (
      !this.rules.canMove(
        input.fromStoreId,
        input.toStoreId,
        allowed.map((store) => store.id),
      )
    ) {
      throw TransferRejectedError.create();
    }
    const source = await this.stock.lockSku(input.fromStoreId, input.sku);
    const dest = await this.stock.byStoreSku(input.toStoreId, input.sku);
    if (!dest) {
      await this.stock.insert({
        storeId: input.toStoreId,
        sku: input.sku,
        onHand: 0,
        version: 0,
      });
    }
    const destination = await this.stock.lockSku(input.toStoreId, input.sku);
    let nextSource: number;
    let nextDest: number;
    try {
      nextSource = this.inventory.apply(
        source.onHand,
        -input.quantity,
        source.version,
        source.version,
      );
      nextDest = this.inventory.apply(
        destination.onHand,
        input.quantity,
        destination.version,
        destination.version,
      );
    } catch {
      throw TransferRejectedError.create();
    }
    await this.stock.update({ id: source.id }, { onHand: nextSource, version: source.version + 1 });
    await this.stock.update(
      { id: destination.id },
      { onHand: nextDest, version: destination.version + 1 },
    );
    await this.movements.insert({
      storeId: input.fromStoreId,
      sku: input.sku,
      delta: -input.quantity,
      reason: "transfer_out",
      saleId: "",
    });
    await this.movements.insert({
      storeId: input.toStoreId,
      sku: input.sku,
      delta: input.quantity,
      reason: "transfer_in",
      saleId: "",
    });
    const transfer = await this.transfers.insert({
      fromStoreId: input.fromStoreId,
      toStoreId: input.toStoreId,
      sku: input.sku,
      quantity: input.quantity,
      state: "posted",
    });
    return CreateTransferOutput.create({ transferId: transfer.id });
  }
}
