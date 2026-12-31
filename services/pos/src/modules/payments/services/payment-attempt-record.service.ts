/**
 * Stackra file contract:
 * Purpose: Persist external payment attempts before a provider call.
 * Boundary: persistence only. No card data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { PaymentAttempt } from "#modules/payments/models/payment-attempt.model";

/** Payment attempt rows of the running tenant. */
export class PaymentAttemptRecordService extends CrudService<PaymentAttempt> {
  /** Latest attempt for a sale. */
  latestForSale(saleId: string): Promise<PaymentAttempt | null> {
    return this.findOne({ saleId });
  }

  /** Attempt by provider id. */
  byProviderAttempt(providerAttemptId: string): Promise<PaymentAttempt | null> {
    return this.findOne({ providerAttemptId });
  }
}
