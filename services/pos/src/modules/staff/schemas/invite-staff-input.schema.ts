/**
 * Stackra file contract:
 * Purpose: Input for inviting a staff member.
 * Boundary: recipient, role and stores. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Invite one verified recipient. */
export class InviteStaffInput extends Schema {
  /** Documents the InviteStaffInput recipient declaration in this file. */
  @Str({ max: 200 })
  recipient!: string;

  /** Hours until the invitation expires. */
  @Int({
    min: 1,
    max: 168,
  })
  expiresInHours!: number;

  /** Documents the InviteStaffInput role declaration in this file. */
  role!: string;

  /** Documents the InviteStaffInput storeIds declaration in this file. */
  storeIds!: string[];
}
