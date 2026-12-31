/**
 * Stackra file contract:
 * Purpose: Read and write promotions.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Promotion } from "#modules/promotions/models/promotion.model";

/** Promotion rows of the running tenant. */
export class PromotionRecordService extends CrudService<Promotion> {
  /** Promotion for a code. */
  byCode(code: string): Promise<Promotion | null> {
    return this.findOne({ code });
  }
}
