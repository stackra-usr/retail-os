/**
 * Stackra file contract:
 * Purpose: List finalized sales for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { SaleRejectedError } from "#modules/sales/errors/sale-rejected.error";
import type { ListSalesInput } from "#modules/sales/schemas/list-sales-input.schema";
import { ListSalesOutput } from "#modules/sales/schemas/list-sales-output.schema";
import { SaleView } from "#modules/sales/schemas/sale-view.schema";
import type { SaleRecordService } from "#modules/sales/services/sale-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated sale list. */
export class ListSalesQuery extends Query({
  key: "sale.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly sales: SaleRecordService,
  ) {
    super();
  }

  /** Documents the ListSalesQuery handle declaration in this file. */
  async handle(input: ListSalesInput, ctx: QueryContext): Promise<ListSalesOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw SaleRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.sales.find({ storeId: input.storeId });
    return ListSalesOutput.create({
      sales: rows
        .toSorted((a, b) => b.id.localeCompare(a.id))
        .map((row) =>
          SaleView.create({
            saleId: row.id,
            receiptId: row.receiptId,
            totalMinor: row.totalMinor,
            taxMinor: row.taxMinor,
            state: row.state,
            discountMinor: row.discountMinor,
            customerId: row.customerId,
          }),
        ),
    });
  }
}
