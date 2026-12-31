/**
 * Stackra file contract:
 * Purpose: Install a published app after current store consent.
 * Boundary: credential reference only. Revoked installations stay terminal.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import type { ConsentGrantRecordService } from "#modules/consent/services/consent-grant-record.service";
import { InstallationRejectedError } from "#modules/installations/errors/installation-rejected.error";
import type { InstallAppInput } from "#modules/installations/schemas/install-app-input.schema";
import { InstallAppOutput } from "#modules/installations/schemas/install-app-output.schema";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";
import type { InstallationService } from "#modules/installations/services/installation.service";
import type { ListingRecordService } from "#modules/marketplace/services/listing-record.service";
import type { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";

/** Install one app. */
export class InstallAppAction extends Action({
  key: "installation.install",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly installations: InstallationRecordService,
    private readonly rules: InstallationService,
    private readonly listings: ListingRecordService,
    private readonly publishers: PublisherRecordService,
    private readonly grants: ConsentGrantRecordService,
  ) {
    super();
  }

  /** Documents the InstallAppAction handle declaration in this file. */
  async handle(input: InstallAppInput, ctx: ActionContext): Promise<InstallAppOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw InstallationRejectedError.create();
    const listing = await this.listings.byApp(input.appKey, input.major);
    const publisher = listing ? await this.publishers.findOne({ id: listing.publisherId }) : null;
    const grant = await this.grants.current(input.appKey, input.storeId);
    const existing = await this.installations.byAppStore(input.appKey, input.storeId);
    if (existing?.state === "revoked") throw InstallationRejectedError.create();
    try {
      const state = this.rules.transition(
        existing?.state === "paused" ? "paused" : "pending",
        "connect",
        {
          authorizedAdmin: true,
          currentConsent: !!grant && grant.major === input.major,
          providerConfirmed: true,
          published: listing?.status === "published" && publisher?.suspended !== true,
        },
      );
      if (existing) {
        await this.installations.update(
          { id: existing.id },
          {
            state,
            scopes: grant?.scopes ?? listing?.scopes ?? "",
            credentialRef: input.credentialRef,
          },
        );
        return InstallAppOutput.create({ installationId: existing.id, state });
      }
      const created = await this.installations.insert({
        appKey: input.appKey,
        storeId: input.storeId,
        scopes: grant?.scopes ?? "",
        credentialRef: input.credentialRef,
        state,
      });
      return InstallAppOutput.create({ installationId: created.id, state: created.state });
    } catch {
      throw InstallationRejectedError.create();
    }
  }
}
