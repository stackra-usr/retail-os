/**
 * Stackra file contract:
 * Purpose: Read and write vendor connections.
 * Boundary: persistence only. Credential references only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { VendorConnection } from "#modules/connections/models/vendor-connection.model";

/** Vendor connection rows of the running tenant. */
export class VendorConnectionRecordService extends CrudService<VendorConnection> {
  /** Connection for an installation. */
  byInstallation(installationId: PublicId<"ins">): Promise<VendorConnection | null> {
    return this.findOne({ installationId });
  }
}
