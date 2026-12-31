/**
 * Stackra file contract:
 * Purpose: Seed a small demo catalog and opening stock for local till and dashboard use.
 * Boundary: owner or store manager. Existing SKUs are left unchanged.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { SeedDemoCatalogInput } from "#modules/catalog/schemas/seed-demo-catalog-input.schema";
import { SeedDemoCatalogOutput } from "#modules/catalog/schemas/seed-demo-catalog-output.schema";
import type { ProductRecordService } from "#modules/catalog/services/product-record.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/**
 * Demo catalog used only to give a new store real persisted products.
 * Prices, tax and opening stock are written through the same tables as a
 * merchant-created product. Existing SKUs are never overwritten.
 */
const DEMO_PRODUCTS = [
  {
    sku: "TEA-001",
    barcode: "6281000000011",
    name: "Black tea",
    priceMinor: 500,
    taxBps: 500,
    onHand: 24,
  },
  {
    sku: "COF-001",
    barcode: "6281000000028",
    name: "Ground coffee",
    priceMinor: 1200,
    taxBps: 500,
    onHand: 18,
  },
  {
    sku: "MLK-001",
    barcode: "6281000000035",
    name: "Fresh milk",
    priceMinor: 700,
    taxBps: 500,
    onHand: 12,
  },
] as const;

/** Seed the demo catalog. */
export class SeedDemoCatalogAction extends Action({
  key: "product.seed",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly products: ProductRecordService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
  ) {
    super();
  }

  /**
   * Insert missing demo products and opening stock for one authorized store.
   * The caller must be an active owner or store manager with a live store grant.
   */
  async handle(input: SeedDemoCatalogInput, ctx: ActionContext): Promise<SeedDemoCatalogOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    const skus: string[] = [];
    for (const item of DEMO_PRODUCTS) {
      const existing = await this.products.bySku(item.sku);
      if (!existing) {
        await this.products.insert({
          sku: item.sku,
          barcode: item.barcode,
          name: item.name,
          priceMinor: item.priceMinor,
          taxBps: item.taxBps,
          active: true,
        });
      }
      const level = await this.stock.byStoreSku(input.storeId, item.sku);
      if (!level) {
        await this.stock.insert({
          storeId: input.storeId,
          sku: item.sku,
          onHand: item.onHand,
          version: 0,
        });
        await this.movements.insert({
          storeId: input.storeId,
          sku: item.sku,
          delta: item.onHand,
          reason: "opening",
          saleId: "",
        });
      }
      skus.push(item.sku);
    }
    return SeedDemoCatalogOutput.create({ skus });
  }
}
