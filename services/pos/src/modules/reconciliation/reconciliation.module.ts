/**
 * Stackra file contract:
 * Purpose: Reconciliation module exports.
 * Boundary: drawer variance classification.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ReconciliationService } from "#modules/reconciliation/services/reconciliation.service";

/** Documents the ReconciliationModule declaration in this file. */
export class ReconciliationModule extends Module({
  exports: [ReconciliationService],
}) {}
