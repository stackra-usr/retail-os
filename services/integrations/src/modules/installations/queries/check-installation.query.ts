/**
 * Stackra file contract:
 * Purpose: Recheck a live installation, tenant and scope before a call or retry.
 * Boundary: revoked or paused installations are denied.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { CheckInstallationInput } from "#modules/installations/schemas/check-installation-input.schema";
import { CheckInstallationOutput } from "#modules/installations/schemas/check-installation-output.schema";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";
import type { InstallationService } from "#modules/installations/services/installation.service";
import { splitScopes } from "#modules/marketplace/functions/split-scopes.function";

/** Live installation check. */
export class CheckInstallationQuery extends Query({
  key: "installation.check",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly installations: InstallationRecordService,
    private readonly rules: InstallationService,
  ) {
    super();
  }

  /** Documents the CheckInstallationQuery handle declaration in this file. */
  async handle(input: CheckInstallationInput, ctx: QueryContext): Promise<CheckInstallationOutput> {
    if (ctx.actor.kind !== ActorKind.User || !ctx.actor.scopeId) {
      return CheckInstallationOutput.create({ allowed: false, state: "revoked" });
    }
    const installation = await this.installations.findOne({ id: input.installationId });
    if (!installation) return CheckInstallationOutput.create({ allowed: false, state: "revoked" });
    const scopes = splitScopes(installation.scopes);
    const allowed = this.rules.allows(
      {
        id: installation.id,
        organization: installation.tenantId,
        app: installation.appKey,
        state:
          installation.state === "active" || installation.state === "paused"
            ? installation.state
            : "revoked",
        scopes,
      },
      {
        installation: installation.id,
        app: installation.appKey,
        organization: installation.tenantId,
        scopes,
      },
      ctx.actor.scopeId,
      input.scope,
      true,
    );
    return CheckInstallationOutput.create({ allowed, state: installation.state });
  }
}
