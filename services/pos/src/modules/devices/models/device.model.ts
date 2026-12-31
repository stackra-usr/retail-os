/**
 * Stackra file contract:
 * Purpose: Persist a shared till enrolled at one store.
 * Boundary: tenant-owned device. The device secret is stored only as a hash.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { Duration } from "@stackra/contracts";
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** A till bound to one store. */
@Index(["storeId", "state"])
@Index(["secretHash"], { unique: true })
export class Device extends Model.with(
  HasPublicId("dev"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Documents the Device name declaration in this file. */
  @Str({ max: 80 })
  name!: string;

  /** SHA-256 of the device secret held in device secret storage. */
  @Str({ max: 64 })
  secretHash!: string;

  /** Store this till belongs to. */
  storeId!: PublicId<"sto">;

  /** `pending`, `enrolled` or `revoked`. */
  state = "pending";
}
