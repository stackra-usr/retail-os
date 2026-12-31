/**
 * Stackra file contract:
 * Purpose: Post a balanced journal in one currency.
 * Boundary: owner only. Unbalanced journals are refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { LedgerRejectedError } from "#modules/finance/errors/ledger-rejected.error";
import type { PostJournalInput } from "#modules/finance/schemas/post-journal-input.schema";
import { PostJournalOutput } from "#modules/finance/schemas/post-journal-output.schema";
import type { LedgerEntryRecordService } from "#modules/finance/services/ledger-entry-record.service";
import type { LedgerService } from "#modules/finance/services/ledger.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Post one journal. */
export class PostJournalAction extends Action({
  key: "ledger.post",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly ledger: LedgerService,
    private readonly entries: LedgerEntryRecordService,
  ) {
    super();
  }

  /** Documents the PostJournalAction handle declaration in this file. */
  async handle(input: PostJournalInput, ctx: ActionContext): Promise<PostJournalOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    const lines = input.lines.map((line) => ({
      currency: input.currency,
      signedMinor: line.signedMinor,
    }));
    if (!this.ledger.balanced(input.currency, lines)) throw LedgerRejectedError.create();
    for (const line of input.lines) {
      await this.entries.insert({
        journalId: input.journalId,
        account: line.account,
        currency: input.currency,
        signedMinor: line.signedMinor,
      });
    }
    return PostJournalOutput.create({ journalId: input.journalId });
  }
}
