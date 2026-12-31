/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's organization.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Organization } from "#modules/organizations/models/organization.model";

/** Organization rows of the running tenant. */
export class OrganizationRecordService extends CrudService<Organization> {}
