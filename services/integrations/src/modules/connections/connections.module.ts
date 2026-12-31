/**
 * Stackra file contract:
 * Purpose: Connections module exports.
 * Boundary: credential reference persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ConnectionService } from "#modules/connections/services/connection.service";
import { VendorConnectionRecordService } from "#modules/connections/services/vendor-connection-record.service";

/** Documents the ConnectionsModule declaration in this file. */
export class ConnectionsModule extends Module({
  exports: [ConnectionService, VendorConnectionRecordService],
}) {}
