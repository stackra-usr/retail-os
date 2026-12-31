/**
 * Stackra file contract:
 * Purpose: Derive net sales from posted sales and refunds for one store.
 * Boundary: live store grant. One currency from checkout settings.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { CheckoutConfig } from "#config/checkout.config";
import type { NetSalesInput } from "#modules/reporting/schemas/net-sales-input.schema";
import { NetSalesOutput } from "#modules/reporting/schemas/net-sales-output.schema";
import type { ReportingService } from "#modules/reporting/services/reporting.service";
import type { SaleReturnRecordService } from "#modules/returns/services/sale-return-record.service";
import type { SaleRecordService } from "#modules/sales/services/sale-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Net sales for one store. */
export class NetSalesQuery extends Query({
  key: "report.net",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly sales: SaleRecordService,
    private readonly returns: SaleReturnRecordService,
    private readonly reporting: ReportingService,
    private readonly settings: CheckoutConfig,
  ) {
    super();
  }

  /** Documents the NetSalesQuery handle declaration in this file. */
  async handle(input: NetSalesInput, ctx: QueryContext): Promise<NetSalesOutput> {
    if (ctx.actor.kind !== ActorKind.User) {
      return NetSalesOutput.create({ currency: this.settings.currency, netMinor: 0 });
    }
    await this.access.requireStore(ctx.actor, input.storeId);
    const sales = await this.sales.find({ storeId: input.storeId });
    const refunds = await this.returns.find({});
    const saleIds = new Set(sales.map((sale) => sale.id));
    const entries = [
      ...sales.map((sale) => ({
        currency: this.settings.currency,
        amount: sale.totalMinor,
        kind: "sale" as const,
      })),
      ...refunds
        .filter((row) => saleIds.has(row.saleId))
        .map((row) => ({
          currency: this.settings.currency,
          amount: row.refundMinor,
          kind: "refund" as const,
        })),
    ];
    return NetSalesOutput.create({
      currency: this.settings.currency,
      netMinor: this.reporting.net(this.settings.currency, entries),
    });
  }
}
