/**
 * Stackra file contract:
 * Purpose: Bind Stackra's ZITADEL IdpAdmin driver for the hosted ZITADEL at https://auth.figentra.store.
 * Boundary: replaces `identity.IdpAdmin`, a port with two candidates (memory, zitadel) and no config selector, so
 *           the host binds it. Replaces the former local in-memory stand-in used for mock auth.
 * Runtime: isomorphic
 * Governing contract: ADR 0206, ADR 0294
 */
import { Replaces } from "@stackra/container";
import { IdpAdminConfig, ZitadelIdpAdminDriver as StackraZitadelIdpAdminDriver } from "@stackra/identity";
import { IdpAdmin } from "@stackra/identity/contracts";

/** ZITADEL-backed IdpAdmin for hosted environments. */
@Replaces(IdpAdmin)
export class ZitadelIdpAdminDriver extends StackraZitadelIdpAdminDriver {
  /** Documents the ZitadelIdpAdminDriver constructor declaration in this file. */
  constructor(config: IdpAdminConfig) {
    super(config);
  }
}
