/**
 * Stackra file contract:
 * Purpose: props type for `PosResourcePage`.
 * Boundary: type only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
import type { PosServiceResource } from "#src/panel/pos-service-resource.type";

export interface PosResourcePageProps {
  readonly service: PosServiceResource;
}
