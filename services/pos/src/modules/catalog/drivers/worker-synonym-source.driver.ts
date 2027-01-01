/**
 * Stackra file contract:
 * Purpose: Bind a Worker-loadable SynonymSource driver until @stackra/data-maintenance ships a Worker driver.
 * Boundary: thin @Replaces adapter over @stackra/search MemorySynonymSourceDriver.
 * Runtime: isomorphic
 * Governing contract: ADR 0263, ADR 0294
 */
import { Driver, Replaces } from "@stackra/container";
import { MemorySynonymSourceDriver } from "@stackra/search";
import { type SynonymSet, SynonymSource } from "@stackra/search/contracts";

/** Worker-compatible SynonymSource driver for Cloudflare Workers deployment. */
@Replaces(SynonymSource)
export class WorkerSynonymSourceDriver extends Driver(SynonymSource, {
  runtimes: ["node", "worker"],
}) {
  private readonly inner = new MemorySynonymSourceDriver();

  /** Load synonym sets for the requested indexes and optional language. */
  setsOf(indexes: readonly string[], language?: string): Promise<readonly SynonymSet[]> {
    return this.inner.setsOf(indexes, language);
  }
}
