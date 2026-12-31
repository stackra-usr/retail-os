/**
 * Stackra file contract:
 * Purpose: Customers module exports.
 * Boundary: customer persistence and marketing rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { CustomerRecordService } from "#modules/customers/services/customer-record.service";
import { CustomerService } from "#modules/customers/services/customer.service";

/** Documents the CustomersModule declaration in this file. */
export class CustomersModule extends Module({
  exports: [CustomerService, CustomerRecordService],
}) {}
