/**
 * Stackra file contract:
 * Purpose: Tax module exports.
 * Boundary: inclusive tax arithmetic.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { TaxService } from "#modules/tax/services/tax.service";

/** Documents the TaxModule declaration in this file. */
export class TaxModule extends Module({
  exports: [TaxService],
}) {}
