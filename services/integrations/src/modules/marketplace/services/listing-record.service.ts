/**
 * Stackra file contract:
 * Purpose: Read and write marketplace listings.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Listing } from "#modules/marketplace/models/listing.model";

/** Documents the ListingRecordService declaration in this file. */
export class ListingRecordService extends CrudService<Listing> {
  /** Listing for an app major version. */
  byApp(appKey: string, major: number): Promise<Listing | null> {
    return this.findOne({ appKey, major });
  }
}
