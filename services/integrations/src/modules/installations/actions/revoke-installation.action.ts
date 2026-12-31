/**
 * Stackra file contract:
 * Purpose: Revoke an installation so later calls and retries are denied.
 * Boundary: revocation is terminal. Credential references are cleared.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { InstallationRejectedError } from "#modules/installations/errors/installation-rejected.error";
import type { RevokeInstallationInput } from "#modules/installations/schemas/revoke-installation-input.schema";
import { InstallAppOutput } from "#modules/installations/schemas/install-app-output.schema";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";
import type { InstallationService } from "#modules/installations/services/installation.service";

/** Revoke one installation. */
export class RevokeInstallationAction extends Action({
  key: "installation.revoke",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly installations: InstallationRecordService,
    private readonly rules: InstallationService,
  ) {
    super();
  }

  /** Documents the RevokeInstallationAction handle declaration in this file. */
  async handle(input: RevokeInstallationInput, ctx: ActionContext): Promise<InstallAppOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw InstallationRejectedError.create();
    const installation = await this.installations.lock({ id: input.installationId });
    const state = this.rules.transition(
      installation.state === "active" ||
        installation.state === "paused" ||
        installation.state === "revoked"
        ? installation.state
        : "pending",
      "revoke",
      {
        authorizedAdmin: true,
        currentConsent: false,
        providerConfirmed: false,
        published: false,
      },
    );
    await this.installations.update({ id: installation.id }, { state, credentialRef: "" });
    return InstallAppOutput.create({ installationId: installation.id, state });
  }
}
