/**
 * Stackra file contract:
 * Purpose: List committed sale outbox events for one store.
 * Boundary: live store grant. Delivery to integrations happens after this read.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { SaleRejectedError } from "#modules/sales/errors/sale-rejected.error";
import type { ListSaleOutboxInput } from "#modules/sales/schemas/list-sale-outbox-input.schema";
import { ListSaleOutboxOutput } from "#modules/sales/schemas/list-sale-outbox-output.schema";
import { SaleOutboxView } from "#modules/sales/schemas/sale-outbox-view.schema";
import type { SaleOutboxRecordService } from "#modules/sales/services/sale-outbox-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated sale outbox list. */
export class ListSaleOutboxQuery extends Query({
  key: "sale.outbox",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly outbox: SaleOutboxRecordService,
  ) {
    super();
  }

  /**
   * Return committed sale events for one granted store.
   * Delivery to integrations happens after this read and uses the event id only.
   */
  async handle(input: ListSaleOutboxInput, ctx: QueryContext): Promise<ListSaleOutboxOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw SaleRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.outbox.find({ storeId: input.storeId });
    return ListSaleOutboxOutput.create({
      events: rows
        .toSorted((a, b) => b.id.localeCompare(a.id))
        .map((row) =>
          SaleOutboxView.create({
            eventId: row.id,
            eventName: row.eventName,
            saleId: row.saleId,
            storeId: row.storeId,
          }),
        ),
    });
  }
}
