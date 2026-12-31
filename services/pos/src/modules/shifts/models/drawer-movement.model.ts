/**
 * Stackra file contract:
 * Purpose: Persist an append-only cash drawer movement.
 * Boundary: tenant-owned drawer row.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One drawer movement. */
@Index(["shiftId"])
export class DrawerMovement extends Model.with(
  HasPublicId("drm"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** `float`, `sale`, `refund`, `cash_in` or `cash_out`. */
  @Str({ max: 16 })
  kind!: string;

  /** Signed minor units. */
  @Int
  amountMinor!: number;

  /** Shift that owns the drawer. */
  shiftId!: PublicId<"shf">;
}
