/**
 * Stackra file contract:
 * Purpose: Merchant owner grants for marketplace consent and installations.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { ConnectionPermissions } from "#modules/connections/access/connection.permissions";
import { ConsentPermissions } from "#modules/consent/access/consent.permissions";
import { DeliveryPermissions } from "#modules/deliveries/access/delivery.permissions";
import { InstallationPermissions } from "#modules/installations/access/installation.permissions";
import { ListingPermissions } from "#modules/marketplace/access/listing.permissions";
import { PublisherPermissions } from "#modules/publishers/access/publisher.permissions";

/** Documents the MerchantOwnerRole declaration in this file. */
export class MerchantOwnerRole extends Role({
  grants: [
    PublisherPermissions.submit,
    ListingPermissions.list,
    ListingPermissions.submit,
    ListingPermissions.review,
    ConsentPermissions.grant,
    InstallationPermissions.check,
    InstallationPermissions.list,
    InstallationPermissions.install,
    InstallationPermissions.revoke,
    ConnectionPermissions.bind,
    DeliveryPermissions.record,
    DeliveryPermissions.retry,
  ],
}) {}
