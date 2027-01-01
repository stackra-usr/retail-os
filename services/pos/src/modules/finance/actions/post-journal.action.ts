/**
 * Stackra file contract:
 * Purpose: Post a balanced journal in one currency through @stackra/ledger Journal<LedgerEntry>.
 * Boundary: owner only. Unbalanced postings are refused.
 * Runtime: node
 * Governing contract: ADR 0220, ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { UnbalancedPostingError } from "@stackra/ledger";
import type { Journal } from "@stackra/ledger/node";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { LedgerRejectedError } from "#modules/finance/errors/ledger-rejected.error";
import type { LedgerEntry } from "#modules/finance/models/ledger-entry.model";
import type { PostJournalInput } from "#modules/finance/schemas/post-journal-input.schema";
import { PostJournalOutput } from "#modules/finance/schemas/post-journal-output.schema";
import type { LedgerService } from "#modules/finance/services/ledger.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Post one balanced journal via @stackra/ledger. */
export class PostJournalAction extends Action({
  key: "ledger.post",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly ledger: LedgerService,
    private readonly journal: Journal<LedgerEntry>,
  ) {
    super();
  }

  /** Validate owner access and post balanced lines atomically through Journal<LedgerEntry>. */
  async handle(input: PostJournalInput, ctx: ActionContext): Promise<PostJournalOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    try {
      const lines = this.ledger.toJournalLines(input.journalId, input.currency, input.lines);
      await this.journal.post(lines);
    } catch (error) {
      if (error instanceof UnbalancedPostingError || error instanceof RangeError || error instanceof TypeError) {
        throw LedgerRejectedError.create();
      }
      throw error;
    }
    return PostJournalOutput.create({ journalId: input.journalId });
  }
}
