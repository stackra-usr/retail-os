/**
 * Stackra file contract:
 * Purpose: Prove the resource form renders HeroUI fields for a named input.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";

import { ResourceForm } from "#src/components/resource-form";

describe("resource form", () => {
  it("renders the title and labelled field", () => {
    render(
      <ResourceForm
        title="Create store"
        submitLabel="Create store"
        fields={[{ name: "name", label: "Store name" }]}
        onSubmit={() => undefined}
      />,
    );
    expect(screen.getByRole("heading", { name: "Create store" })).toBeTruthy();
    expect(screen.getByLabelText("Store name")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create store" })).toBeTruthy();
  });
});
