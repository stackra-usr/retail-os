/**
 * Stackra file contract:
 * Purpose: Resolve a barcode to the authoritative catalog price, tax and stock.
 * Boundary: live store grant. Leading zeroes are preserved.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { CatalogService } from "#modules/catalog/services/catalog.service";
import type { ProductRecordService } from "#modules/catalog/services/product-record.service";
import type { ScanProductInput } from "#modules/catalog/schemas/scan-product-input.schema";
import { ScanProductOutput } from "#modules/catalog/schemas/scan-product-output.schema";
import { ProductRejectedError } from "#modules/catalog/errors/product-rejected.error";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import type { TaxService } from "#modules/tax/services/tax.service";

/** Scan one barcode. */
export class ScanProductQuery extends Query({
  key: "product.scan",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly catalog: CatalogService,
    private readonly products: ProductRecordService,
    private readonly stock: StockLevelRecordService,
    private readonly tax: TaxService,
  ) {
    super();
  }

  /** Documents the ScanProductQuery handle declaration in this file. */
  async handle(input: ScanProductInput, ctx: QueryContext): Promise<ScanProductOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ProductRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.products.find({});
    const sku = this.catalog.resolve(
      input.barcode,
      rows.map((row) => ({ sku: row.sku, barcode: row.barcode, active: row.active })),
    );
    if (!sku) throw ProductRejectedError.create();
    const product = await this.products.bySku(sku);
    const level = product ? await this.stock.byStoreSku(input.storeId, sku) : null;
    if (!product || !level) throw ProductRejectedError.create();
    return ScanProductOutput.create({
      sku: product.sku,
      name: product.name,
      priceMinor: product.priceMinor,
      taxMinor: this.tax.included(product.priceMinor, product.taxBps),
      onHand: level.onHand,
    });
  }
}
