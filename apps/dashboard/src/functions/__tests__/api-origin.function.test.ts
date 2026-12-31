/**
 * Stackra file contract:
 * Purpose: Prove the dashboard API origin default.
 * Boundary: no network.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { apiOrigin } from "../api-origin.function";

describe("api origin", () => {
  it("defaults to the local gateway", () => {
    expect(apiOrigin()).toBe("http://localhost:4000");
  });
});
