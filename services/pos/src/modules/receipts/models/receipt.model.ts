/**
 * Stackra file contract:
 * Purpose: Persist an issued receipt identity.
 * Boundary: tenant-owned receipt. Reprinting keeps the issued number.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One issued receipt. */
@Index(["saleId"], { unique: true })
@Index(["number"], { unique: true })
export class Receipt extends Model.with(HasPublicId("rcp"), BelongsToTenant, Timestamps) {
  /** Issued receipt number. */
  @Str({ max: 32 })
  number!: string;

  /** Documents the Receipt saleId declaration in this file. */
  saleId!: PublicId<"sal">;

  /** Store that issued the receipt. */
  storeId!: PublicId<"sto">;

  /** Whether a printer later failed after commit. */
  printFailed = false;
}
