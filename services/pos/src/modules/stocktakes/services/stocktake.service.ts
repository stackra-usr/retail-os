/**
 * Stackra file contract:
 * Purpose: Prevent blind counts overwriting intervening movements.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the StocktakeService declaration in this file. */
export class StocktakeService extends Service {
  /** Documents the StocktakeService decision declaration in this file. */
  decision(
    counted: number | null,
    capturedVersion: number,
    currentVersion: number,
  ): "skip" | "post" | "recount" {
    if (counted === null) return "skip";
    if (![counted, capturedVersion, currentVersion].every((n) => Number.isSafeInteger(n) && n >= 0))
      throw new RangeError("invalid_count");
    return capturedVersion === currentVersion ? "post" : "recount";
  }
}
