/**
 * Stackra file contract:
 * Purpose: Payments module exports.
 * Boundary: tender and payment-attempt persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { PaymentAttemptRecordService } from "#modules/payments/services/payment-attempt-record.service";
import { PaymentService } from "#modules/payments/services/payment.service";
import { TenderRecordService } from "#modules/payments/services/tender-record.service";

/** Documents the PaymentsModule declaration in this file. */
export class PaymentsModule extends Module({
  exports: [PaymentService, TenderRecordService, PaymentAttemptRecordService],
}) {}
