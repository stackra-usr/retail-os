/**
 * Stackra file contract:
 * Purpose: Bind a Worker-loadable Reranker driver until @stackra/search marks its HTTP reranker Worker-compatible.
 * Boundary: thin @Replaces adapter over @stackra/search MemoryRerankerDriver.
 * Runtime: isomorphic
 * Governing contract: ADR 0263, ADR 0294
 */
import { Driver, Replaces } from "@stackra/container";
import { MemoryRerankerDriver } from "@stackra/search";
import { type RerankCandidate, type RerankHit, Reranker } from "@stackra/search/contracts";

/** Worker-compatible Reranker driver for Cloudflare Workers deployment. */
@Replaces(Reranker)
export class WorkerRerankerDriver extends Driver(Reranker, {
  runtimes: ["node", "worker"],
}) {
  /** Maximum candidates per rerank call. */
  readonly topN = 50;

  private readonly inner = new MemoryRerankerDriver();

  /** Rerank search candidates. */
  rerank(
    query: string,
    candidates: readonly RerankCandidate[],
    topN: number,
  ): Promise<readonly RerankHit[]> {
    return this.inner.rerank(query, candidates, topN);
  }
}
