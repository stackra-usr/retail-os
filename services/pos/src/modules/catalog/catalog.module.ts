/**
 * Stackra file contract:
 * Purpose: Catalog module exports.
 * Boundary: product persistence and barcode resolution.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { CatalogService } from "#modules/catalog/services/catalog.service";
import { ProductRecordService } from "#modules/catalog/services/product-record.service";

/** Documents the CatalogModule declaration in this file. */
export class CatalogModule extends Module({
  exports: [CatalogService, ProductRecordService],
}) {}
