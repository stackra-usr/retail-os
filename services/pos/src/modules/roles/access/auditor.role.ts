/**
 * Stackra file contract:
 * Purpose: Read-only auditor role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { ProductPermissions } from "#modules/catalog/access/product.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";

/** Read-only auditor. */
export class AuditorRole extends Role({
  grants: [
    StorePermissions.read,
    StorePermissions.list,
    StorePermissions.selected,
    ProductPermissions.scan,
  ],
}) {}
