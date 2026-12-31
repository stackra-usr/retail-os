/**
 * Stackra file contract:
 * Purpose: Reprint an issued receipt without changing its number.
 * Boundary: live store grant. The issued number is stable.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { ReceiptRejectedError } from "#modules/receipts/errors/receipt-rejected.error";
import type { ReprintReceiptInput } from "#modules/receipts/schemas/reprint-receipt-input.schema";
import { ReprintReceiptOutput } from "#modules/receipts/schemas/reprint-receipt-output.schema";
import type { ReceiptRecordService } from "#modules/receipts/services/receipt-record.service";
import type { ReceiptService } from "#modules/receipts/services/receipt.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Reprint one receipt. */
export class ReprintReceiptAction extends Action({
  key: "receipt.reprint",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly receipts: ReceiptRecordService,
    private readonly numbers: ReceiptService,
  ) {
    super();
  }

  /** Documents the ReprintReceiptAction handle declaration in this file. */
  async handle(input: ReprintReceiptInput, ctx: ActionContext): Promise<ReprintReceiptOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ReceiptRejectedError.create();
    const receipt = await this.receipts.bySale(input.saleId);
    if (!receipt) throw ReceiptRejectedError.create();
    await this.access.requireStore(ctx.actor, receipt.storeId);
    if (receipt.printFailed) await this.receipts.update({ id: receipt.id }, { printFailed: false });
    return ReprintReceiptOutput.create({
      receiptNumber: this.numbers.number("", 1, receipt.number),
    });
  }
}
