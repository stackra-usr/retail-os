/**
 * Stackra file contract:
 * Purpose: Runtime consent settings.
 * Boundary: public settings only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Config } from "@stackra/config";
import { ConsentOptions } from "#modules/consent/schemas/consent-options.schema";

/** Merchant consent settings. */
export class ConsentConfig extends Config({ schema: ConsentOptions }) {}
