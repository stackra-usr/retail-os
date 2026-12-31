/**
 * Stackra file contract:
 * Purpose: Result of seeding the demo catalog.
 * Boundary: SKUs written or already present.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Seeded catalog SKUs. */
export class SeedDemoCatalogOutput extends Schema {
  /** Documents the SeedDemoCatalogOutput skus declaration in this file. */
  skus!: string[];
}
