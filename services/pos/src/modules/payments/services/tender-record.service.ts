/**
 * Stackra file contract:
 * Purpose: Write cash tenders.
 * Boundary: persistence only. No card data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Tender } from "#modules/payments/models/tender.model";

/** Tender rows of the running tenant. */
export class TenderRecordService extends CrudService<Tender> {}
