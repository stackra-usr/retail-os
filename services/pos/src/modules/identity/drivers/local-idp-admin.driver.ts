/**
 * Stackra file contract:
 * Purpose: Bind the local in-memory IdpAdmin driver while ZITADEL OIDC is not yet configured (MOCK AUTH).
 * Boundary: replaces `identity.IdpAdmin` so the Worker boots without a live ZITADEL admin token; swap for
 *           `ZitadelIdpAdminDriver` once the ZITADEL OIDC application and admin token are provisioned.
 * Runtime: isomorphic
 * Governing contract: ADR 0206, ADR 0294
 */
import { Replaces } from "@stackra/container";
import { MemoryIdpAdminDriver } from "@stackra/identity";
import { IdpAdmin } from "@stackra/identity/contracts";

/** In-memory IdpAdmin stand-in used in preview MOCK AUTH mode. */
@Replaces(IdpAdmin)
export class LocalIdpAdminDriver extends MemoryIdpAdminDriver {}
