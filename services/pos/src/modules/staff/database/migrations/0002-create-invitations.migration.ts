/**
 * Stackra file contract:
 * Purpose: Create the tenant-owned invitations table.
 * Boundary: schema only. Token hashes only.
 * Runtime: node
 * Governing contract: ADR 0159, ADR 0239
 */
import { type Blueprint, Migration, type SchemaBuilder } from "@stackra/database";

/** Documents the CreateInvitationsMigration declaration in this file. */
export class CreateInvitationsMigration extends Migration {
  /** Documents the CreateInvitationsMigration up declaration in this file. */
  up(schema: SchemaBuilder): void {
    schema.create("invitations", (t: Blueprint) => {
      t.hasPublicId("inv");
      t.belongsToTenant();
      t.timestamps();
      t.string("recipient", 200).notNull().comment("Verified recipient email.");
      t.string("role", 32).notNull().default("cashier").comment("Role the invitation grants.");
      t.jsonb("store_ids").notNull().comment("Store ids the invitation covers.");
      t.string("token_hash", 64).notNull().comment("SHA-256 of the single-use token.");
      t.string("status", 20).notNull().default("pending").comment("pending, used or revoked.");
      t.timestamp("expires_at").notNull().comment("Instant after which acceptance is refused.");
      t.unique(["token_hash"]);
      t.index(["recipient", "status"]);
      t.index(["expires_at"]);
    });
  }
}
