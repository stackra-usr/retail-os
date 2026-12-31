/**
 * Stackra file contract:
 * Purpose: Prove the resource table empty and populated states.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";
import { ResourceTable } from "#src/components/resource-table";

describe("resource table", () => {
  it("shows the empty sentence when there are no rows", () => {
    render(
      <ResourceTable
        caption="Stores"
        columns={["Name"]}
        rows={[]}
        empty="No stores are available."
      />,
    );
    expect(screen.getByText("No stores are available.")).toBeTruthy();
  });

  it("renders a row of cells", () => {
    render(
      <ResourceTable
        caption="Stores"
        columns={["Name", "Status"]}
        rows={[["Marina", "open"]]}
        empty="No stores are available."
      />,
    );
    expect(screen.getByText("Marina")).toBeTruthy();
    expect(screen.getByText("open")).toBeTruthy();
  });
});
