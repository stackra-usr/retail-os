/**
 * Stackra file contract:
 * Purpose: List suppliers.
 * Boundary: signed-in staff.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { SupplierRejectedError } from "#modules/suppliers/errors/supplier-rejected.error";
import type { ListSuppliersInput } from "#modules/suppliers/schemas/list-suppliers-input.schema";
import { ListSuppliersOutput } from "#modules/suppliers/schemas/list-suppliers-output.schema";
import { SupplierView } from "#modules/suppliers/schemas/supplier-view.schema";
import type { SupplierRecordService } from "#modules/suppliers/services/supplier-record.service";

/** Authenticated supplier list. */
export class ListSuppliersQuery extends Query({
  key: "supplier.list",
  actors: [ActorKind.User],
}) {
  constructor(private readonly suppliers: SupplierRecordService) {
    super();
  }

  /** Documents the ListSuppliersQuery handle declaration in this file. */
  async handle(_input: ListSuppliersInput, ctx: QueryContext): Promise<ListSuppliersOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw SupplierRejectedError.create();
    const rows = await this.suppliers.find({});
    return ListSuppliersOutput.create({
      suppliers: rows.map((row) =>
        SupplierView.create({ supplierId: row.id, name: row.name, status: row.status }),
      ),
    });
  }
}
