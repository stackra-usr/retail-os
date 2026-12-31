/**
 * Stackra file contract:
 * Purpose: Read and write purchase orders.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { PurchaseOrder } from "#modules/purchasing/models/purchase-order.model";

/** Purchase order rows of the running tenant. */
export class PurchaseOrderRecordService extends CrudService<PurchaseOrder> {}
