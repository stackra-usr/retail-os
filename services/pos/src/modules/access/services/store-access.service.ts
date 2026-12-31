/**
 * Stackra file contract:
 * Purpose: Require an active store grant and an affirmative Stackra IAM decision.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the StoreAccessService declaration in this file. */
export class StoreAccessService extends Service {
  /** Documents the StoreAccessService allows declaration in this file. */
  allows(
    actor: { user: string; organization: string },
    store: string,
    grant: { user: string; organization: string; store: string; active: boolean },
    iamAllowed: boolean,
  ): boolean {
    return (
      iamAllowed === true &&
      grant.active === true &&
      !!actor.user &&
      !!actor.organization &&
      !!store &&
      actor.user === grant.user &&
      actor.organization === grant.organization &&
      store === grant.store
    );
  }
}
