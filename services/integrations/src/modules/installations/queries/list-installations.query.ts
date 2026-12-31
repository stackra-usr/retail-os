/**
 * Stackra file contract:
 * Purpose: List installations of the running tenant.
 * Boundary: signed-in merchant. Credential references stay hidden.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { ListInstallationsInput } from "#modules/installations/schemas/list-installations-input.schema";
import { ListInstallationsOutput } from "#modules/installations/schemas/list-installations-output.schema";
import { InstallationView } from "#modules/installations/schemas/installation-view.schema";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";

/** Authenticated installation list. */
export class ListInstallationsQuery extends Query({
  key: "installation.list",
  actors: [ActorKind.User],
}) {
  constructor(private readonly installations: InstallationRecordService) {
    super();
  }

  /** Documents the ListInstallationsQuery handle declaration in this file. */
  async handle(
    _input: ListInstallationsInput,
    ctx: QueryContext,
  ): Promise<ListInstallationsOutput> {
    if (ctx.actor.kind !== ActorKind.User) {
      return ListInstallationsOutput.create({ installations: [] });
    }
    const rows = await this.installations.find({});
    return ListInstallationsOutput.create({
      installations: rows.map((row) =>
        InstallationView.create({
          installationId: row.id,
          appKey: row.appKey,
          storeId: row.storeId,
          scopes: row.scopes,
          state: row.state,
        }),
      ),
    });
  }
}
