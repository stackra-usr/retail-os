/**
 * Stackra file contract:
 * Purpose: Bootstrap the first owner of the current tenant through an audited, once-only process.
 * Boundary: actor and tenant come from the verified call. Refuses a second bootstrap.
 * Runtime: node
 * Governing contract: ADR 0206, ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { BootstrapRejectedError } from "#modules/organizations/errors/bootstrap-rejected.error";
import type { BootstrapOwnerInput } from "#modules/organizations/schemas/bootstrap-owner-input.schema";
import { BootstrapOwnerOutput } from "#modules/organizations/schemas/bootstrap-owner-output.schema";
import type { BootstrapRecordService } from "#modules/audit/services/bootstrap-record.service";
import type { OrganizationRecordService } from "#modules/organizations/services/organization-record.service";
import type { StoreGrantRecordService } from "#modules/access/services/store-grant-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Create the organization, first store, owner staff row, owner grant and bootstrap evidence. */
export class BootstrapOwnerAction extends Action({
  key: "organization.bootstrap",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly organizations: OrganizationRecordService,
    private readonly stores: StoreRecordService,
    private readonly staff: StaffMemberRecordService,
    private readonly grants: StoreGrantRecordService,
    private readonly bootstrap: BootstrapRecordService,
  ) {
    super();
  }

  /** Documents the BootstrapOwnerAction handle declaration in this file. */
  async handle(input: BootstrapOwnerInput, ctx: ActionContext): Promise<BootstrapOwnerOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw BootstrapRejectedError.create();
    const existing = await this.bootstrap.findOne({});
    if (existing) throw BootstrapRejectedError.create();
    const organization = await this.organizations.insert({
      name: input.organizationName,
      status: "active",
    });
    const store = await this.stores.insert({ name: input.storeName, status: "open" });
    const staff = await this.staff.insert({
      userId: ctx.actor.id,
      issuer: input.issuer,
      subject: input.subject,
      email: input.email,
      role: "owner",
      status: "active",
    });
    await this.grants.insert({
      userId: ctx.actor.id,
      storeId: "",
      role: "owner",
      active: true,
    });
    await this.bootstrap.insert({
      ownerUserId: ctx.actor.id,
      ownerEmail: input.email,
      issuer: input.issuer,
      subject: input.subject,
    });
    return BootstrapOwnerOutput.create({
      organizationId: organization.id,
      storeId: store.id,
      staffId: staff.id,
    });
  }
}
