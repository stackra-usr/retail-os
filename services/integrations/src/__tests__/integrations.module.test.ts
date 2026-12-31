/**
 * Stackra file contract:
 * Purpose: proves the root module of @retail-os/service-integrations, which gen writes as `#stackra/module`, compiles under
 *          `createTestingModule`.
 * Boundary: unit tier; boots the module with the wiring gen registers in `.stackra/vitest.setup.ts`. An authored
 *           root module (`src/<name>.module.ts`, for `exports` or `wrap`) replaces the generated one: import it
 *           from `#src/` then.
 * Runtime: node (vitest)
 * Governing contract: ADR 0022 (test placement); ADR 0263 (decision 12: testing modules); ADR 0305 (rule 15).
 */
import { createTestingModule } from "@stackra/container/testing";
import { describe, expect, it } from "vitest";

import { IntegrationsModule } from "#stackra/module";

describe(IntegrationsModule, () => {
  it("compiles", async () => {
    const app = await createTestingModule(IntegrationsModule).compile();
    // With feature modules it boots those (src/modules/<key>/); without, the root module itself.
    expect(app.modules.length).toBeGreaterThan(0);
    await app.close();
  });
});
