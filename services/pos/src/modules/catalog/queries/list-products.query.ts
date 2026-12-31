/**
 * Stackra file contract:
 * Purpose: List catalog products and current stock for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { ProductRejectedError } from "#modules/catalog/errors/product-rejected.error";
import type { ListProductsInput } from "#modules/catalog/schemas/list-products-input.schema";
import { ListProductsOutput } from "#modules/catalog/schemas/list-products-output.schema";
import { ProductView } from "#modules/catalog/schemas/product-view.schema";
import type { ProductRecordService } from "#modules/catalog/services/product-record.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated product list. */
export class ListProductsQuery extends Query({
  key: "product.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly products: ProductRecordService,
    private readonly stock: StockLevelRecordService,
  ) {
    super();
  }

  /** Documents the ListProductsQuery handle declaration in this file. */
  async handle(input: ListProductsInput, ctx: QueryContext): Promise<ListProductsOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ProductRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.products.find({});
    const products = [];
    for (const row of rows.toSorted((a, b) => a.sku.localeCompare(b.sku))) {
      const level = await this.stock.byStoreSku(input.storeId, row.sku);
      products.push(
        ProductView.create({
          productId: row.id,
          sku: row.sku,
          barcode: row.barcode,
          name: row.name,
          priceMinor: row.priceMinor,
          taxBps: row.taxBps,
          onHand: level?.onHand ?? 0,
          active: row.active,
        }),
      );
    }
    return ListProductsOutput.create({ products });
  }
}
