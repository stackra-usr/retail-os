/**
 * Stackra file contract:
 * Purpose: List stock transfers that touch one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { TransferRejectedError } from "#modules/transfers/errors/transfer-rejected.error";
import type { ListTransfersInput } from "#modules/transfers/schemas/list-transfers-input.schema";
import { ListTransfersOutput } from "#modules/transfers/schemas/list-transfers-output.schema";
import { TransferView } from "#modules/transfers/schemas/transfer-view.schema";
import type { StockTransferRecordService } from "#modules/transfers/services/stock-transfer-record.service";

/** Authenticated transfer list. */
export class ListTransfersQuery extends Query({
  key: "transfer.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly transfers: StockTransferRecordService,
  ) {
    super();
  }

  /** Documents the ListTransfersQuery handle declaration in this file. */
  async handle(input: ListTransfersInput, ctx: QueryContext): Promise<ListTransfersOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw TransferRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.transfers.find({});
    return ListTransfersOutput.create({
      transfers: rows
        .filter((row) => row.fromStoreId === input.storeId || row.toStoreId === input.storeId)
        .map((row) =>
          TransferView.create({
            transferId: row.id,
            fromStoreId: row.fromStoreId,
            toStoreId: row.toStoreId,
            sku: row.sku,
            quantity: row.quantity,
            state: row.state,
          }),
        ),
    });
  }
}
