/**
 * Stackra file contract:
 * Purpose: Bind a Worker-loadable SearchQueryLog driver until @stackra/data-maintenance ships a Worker driver.
 * Boundary: thin @Replaces adapter over @stackra/search MemorySearchQueryLogDriver.
 * Runtime: isomorphic
 * Governing contract: ADR 0263, ADR 0294
 */
import { Driver, Replaces } from "@stackra/container";
import { MemorySearchQueryLogDriver } from "@stackra/search";
import { type SearchQueryEntry, SearchQueryLog } from "@stackra/search/contracts";

/** Worker-compatible SearchQueryLog driver for Cloudflare Workers deployment. */
@Replaces(SearchQueryLog)
export class WorkerSearchQueryLogDriver extends Driver(SearchQueryLog, {
  runtimes: ["node", "worker"],
}) {
  private readonly inner = new MemorySearchQueryLogDriver();

  /** Record a search query entry. */
  record(entry: SearchQueryEntry): Promise<void> {
    return this.inner.record(entry);
  }

  /** Return the most frequent logged phrases matching prefix. */
  popular(model: string, prefix: string, limit: number): Promise<readonly string[]> {
    return this.inner.popular(model, prefix, limit);
  }
}
