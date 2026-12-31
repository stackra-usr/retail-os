/**
 * Stackra file contract:
 * Purpose: One journal line.
 * Boundary: account and signed minor units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** One journal line. */
export class LedgerLineInput extends Schema {
  /** Documents the LedgerLineInput account declaration in this file. */
  @Str({ max: 32 })
  account!: string;

  /** Documents the LedgerLineInput signedMinor declaration in this file. */
  @Int
  signedMinor!: number;
}
