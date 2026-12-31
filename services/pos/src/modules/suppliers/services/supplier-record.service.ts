/**
 * Stackra file contract:
 * Purpose: Read and write suppliers.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Supplier } from "#modules/suppliers/models/supplier.model";

/** Supplier rows of the running tenant. */
export class SupplierRecordService extends CrudService<Supplier> {}
