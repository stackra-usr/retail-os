/**
 * Stackra file contract:
 * Purpose: Append sale audit rows.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { SaleAudit } from "#modules/sales/models/sale-audit.model";

/** Sale audit rows of the running tenant. */
export class SaleAuditRecordService extends CrudService<SaleAudit> {}
