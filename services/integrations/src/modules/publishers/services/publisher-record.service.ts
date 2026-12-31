/**
 * Stackra file contract:
 * Purpose: Read and write marketplace publishers.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Publisher } from "#modules/publishers/models/publisher.model";

/** Documents the PublisherRecordService declaration in this file. */
export class PublisherRecordService extends CrudService<Publisher> {}
