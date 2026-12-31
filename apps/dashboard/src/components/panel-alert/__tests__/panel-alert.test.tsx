/**
 * Stackra file contract:
 * Purpose: Prove the panel alert renders its title and body.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";

import { PanelAlert } from "#src/components/panel-alert";

describe("panel alert", () => {
  it("renders the title and sentence", () => {
    render(
      <PanelAlert status="danger" title="Could not load stores">
        {"Stores could not be loaded."}
      </PanelAlert>,
    );
    expect(screen.getByText("Could not load stores")).toBeTruthy();
    expect(screen.getByText("Stores could not be loaded.")).toBeTruthy();
  });
});
