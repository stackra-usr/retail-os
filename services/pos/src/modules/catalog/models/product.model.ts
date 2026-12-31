/**
 * Stackra file contract:
 * Purpose: Persist a sellable product with barcode and tax-inclusive price.
 * Boundary: tenant-owned catalog row. Price and tax rate are trusted data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { Duration } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One catalog product. */
@Index(["sku"], { unique: true })
@Index(["barcode"], { unique: true })
export class Product extends Model.with(
  HasPublicId("prd"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Stock keeping unit. */
  @Str({ max: 64 })
  sku!: string;

  /** Exact barcode, including leading zeroes. */
  @Str({ max: 64 })
  barcode!: string;

  /** Documents the Product name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Tax-inclusive unit price in minor units. */
  @Int({ min: 0 })
  priceMinor!: number;

  /** Inclusive tax rate in basis points. */
  @Int({
    min: 0,
    max: 10_000,
  })
  taxBps = 500;

  /** Whether the product may be sold. */
  active = true;
}
