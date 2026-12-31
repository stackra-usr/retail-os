/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's bootstrap evidence.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { BootstrapRecord } from "#modules/audit/models/bootstrap-record.model";

/** Bootstrap rows of the running tenant. */
export class BootstrapRecordService extends CrudService<BootstrapRecord> {}
