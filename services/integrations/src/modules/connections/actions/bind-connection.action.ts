/**
 * Stackra file contract:
 * Purpose: Bind a credential reference to an active installation.
 * Boundary: merchant owner. Token values never enter this action.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { ConnectionRejectedError } from "#modules/connections/errors/connection-rejected.error";
import type { BindConnectionInput } from "#modules/connections/schemas/bind-connection-input.schema";
import { BindConnectionOutput } from "#modules/connections/schemas/bind-connection-output.schema";
import type { VendorConnectionRecordService } from "#modules/connections/services/vendor-connection-record.service";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";

/** Bind one connection. */
export class BindConnectionAction extends Action({
  key: "connection.bind",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly installations: InstallationRecordService,
    private readonly connections: VendorConnectionRecordService,
  ) {
    super();
  }

  /** Documents the BindConnectionAction handle declaration in this file. */
  async handle(input: BindConnectionInput, ctx: ActionContext): Promise<BindConnectionOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ConnectionRejectedError.create();
    const installation = await this.installations.findOne({ id: input.installationId });
    if (!installation || installation.state !== "active") throw ConnectionRejectedError.create();
    const existing = await this.connections.byInstallation(installation.id);
    if (existing) {
      await this.connections.update(
        { id: existing.id },
        { credentialRef: input.credentialRef, enabled: true },
      );
      return BindConnectionOutput.create({ connectionId: existing.id });
    }
    const connection = await this.connections.insert({
      installationId: installation.id,
      credentialRef: input.credentialRef,
      enabled: true,
    });
    return BindConnectionOutput.create({ connectionId: connection.id });
  }
}
