/**
 * Stackra file contract:
 * Purpose: Create a catalog product and opening stock at one store.
 * Boundary: owner or store manager. Price and tax come from trusted input, not the till.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { CreateProductInput } from "#modules/catalog/schemas/create-product-input.schema";
import { CreateProductOutput } from "#modules/catalog/schemas/create-product-output.schema";
import type { ProductRecordService } from "#modules/catalog/services/product-record.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Create one product. */
export class CreateProductAction extends Action({
  key: "product.create",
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

  /** Documents the CreateProductAction handle declaration in this file. */
  async handle(input: CreateProductInput, ctx: ActionContext): Promise<CreateProductOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    const product = await this.products.insert({
      sku: input.sku,
      barcode: input.barcode,
      name: input.name,
      priceMinor: input.priceMinor,
      taxBps: input.taxBps,
      active: true,
    });
    await this.stock.insert({
      storeId: input.storeId,
      sku: input.sku,
      onHand: input.onHand,
      version: 0,
    });
    if (input.onHand > 0) {
      await this.movements.insert({
        storeId: input.storeId,
        sku: input.sku,
        delta: input.onHand,
        reason: "opening",
        saleId: "",
      });
    }
    return CreateProductOutput.create({ productId: product.id, sku: product.sku });
  }
}
