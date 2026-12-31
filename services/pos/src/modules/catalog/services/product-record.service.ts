/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's catalog products.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Product } from "#modules/catalog/models/product.model";

/** Product rows of the running tenant. */
export class ProductRecordService extends CrudService<Product> {
  /** Active product for an exact barcode. */
  byBarcode(barcode: string): Promise<Product | null> {
    return this.findOne({ barcode, active: true });
  }

  /** Product for a SKU. */
  bySku(sku: string): Promise<Product | null> {
    return this.findOne({ sku });
  }
}
