/**
 * Stackra file contract:
 * Purpose: Result of posting a stock transfer.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreateTransferOutput declaration in this file. */
export class CreateTransferOutput extends Schema {
  /** Documents the CreateTransferOutput transferId declaration in this file. */
  transferId!: string;
}
