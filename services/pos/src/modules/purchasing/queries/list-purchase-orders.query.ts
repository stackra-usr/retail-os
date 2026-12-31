/**
 * Stackra file contract:
 * Purpose: List purchase orders for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { PurchaseRejectedError } from "#modules/purchasing/errors/purchase-rejected.error";
import type { ListPurchaseOrdersInput } from "#modules/purchasing/schemas/list-purchase-orders-input.schema";
import { ListPurchaseOrdersOutput } from "#modules/purchasing/schemas/list-purchase-orders-output.schema";
import { PurchaseOrderView } from "#modules/purchasing/schemas/purchase-order-view.schema";
import type { PurchaseOrderRecordService } from "#modules/purchasing/services/purchase-order-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated purchase order list. */
export class ListPurchaseOrdersQuery extends Query({
  key: "purchase.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly orders: PurchaseOrderRecordService,
  ) {
    super();
  }

  /** Documents the ListPurchaseOrdersQuery handle declaration in this file. */
  async handle(
    input: ListPurchaseOrdersInput,
    ctx: QueryContext,
  ): Promise<ListPurchaseOrdersOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw PurchaseRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.orders.find({ storeId: input.storeId });
    return ListPurchaseOrdersOutput.create({
      orders: rows.map((row) =>
        PurchaseOrderView.create({
          orderId: row.id,
          supplierId: row.supplierId,
          sku: row.sku,
          ordered: row.ordered,
          received: row.received,
          state: row.state,
        }),
      ),
    });
  }
}
