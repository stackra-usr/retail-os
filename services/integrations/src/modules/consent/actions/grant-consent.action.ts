/**
 * Stackra file contract:
 * Purpose: Grant store-level consent for a published app release.
 * Boundary: tenant comes from the call. Unknown scopes are refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import type { ConsentConfig } from "#config/consent.config";
import { ConsentRejectedError } from "#modules/consent/errors/consent-rejected.error";
import type { GrantConsentInput } from "#modules/consent/schemas/grant-consent-input.schema";
import { GrantConsentOutput } from "#modules/consent/schemas/grant-consent-output.schema";
import type { ConsentGrantRecordService } from "#modules/consent/services/consent-grant-record.service";
import type { ConsentService } from "#modules/consent/services/consent.service";
import { joinScopes } from "#modules/marketplace/functions/join-scopes.function";
import { splitScopes } from "#modules/marketplace/functions/split-scopes.function";
import type { ListingRecordService } from "#modules/marketplace/services/listing-record.service";

/** Grant one store consent. */
export class GrantConsentAction extends Action({
  key: "consent.grant",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly grants: ConsentGrantRecordService,
    private readonly consent: ConsentService,
    private readonly listings: ListingRecordService,
    private readonly settings: ConsentConfig,
  ) {
    super();
  }

  /** Documents the GrantConsentAction handle declaration in this file. */
  async handle(input: GrantConsentInput, ctx: ActionContext): Promise<GrantConsentOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ConsentRejectedError.create();
    const listing = await this.listings.byApp(input.appKey, input.major);
    if (!listing || listing.status !== "published") throw ConsentRejectedError.create();
    const requested = splitScopes(input.scopes);
    const allowed = splitScopes(this.settings.allowedScopes);
    const current = await this.grants.current(input.appKey, input.storeId);
    const decision = this.consent.decide(
      { app: input.appKey, major: input.major, scopes: requested },
      allowed,
      current
        ? { app: current.appKey, major: current.major, scopes: splitScopes(current.scopes) }
        : undefined,
    );
    if (decision === "reject") throw ConsentRejectedError.create();
    if (current) await this.grants.update({ id: current.id }, { active: false });
    const grant = await this.grants.insert({
      appKey: input.appKey,
      storeId: input.storeId,
      major: input.major,
      scopes: joinScopes(requested),
      active: true,
    });
    return GrantConsentOutput.create({ consentId: grant.id });
  }
}
