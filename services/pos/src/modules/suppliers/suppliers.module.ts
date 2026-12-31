/**
 * Stackra file contract:
 * Purpose: Suppliers module exports.
 * Boundary: supplier persistence and approval rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { SupplierRecordService } from "#modules/suppliers/services/supplier-record.service";
import { SupplierService } from "#modules/suppliers/services/supplier.service";

/** Documents the SuppliersModule declaration in this file. */
export class SuppliersModule extends Module({
  exports: [SupplierService, SupplierRecordService],
}) {}
