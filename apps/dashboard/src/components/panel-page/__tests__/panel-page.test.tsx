/**
 * Stackra file contract:
 * Purpose: Prove the panel page frame renders its heading and body.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";

import { PanelPage } from "#src/components/panel-page";

describe("panel page", () => {
  it("renders the heading and children", () => {
    render(
      <PanelPage title="Stores" description="Stores this session may enter.">
        <p>{"Store body"}</p>
      </PanelPage>,
    );
    expect(screen.getByRole("heading", { name: "Stores" })).toBeTruthy();
    expect(screen.getByText("Stores this session may enter.")).toBeTruthy();
    expect(screen.getByText("Store body")).toBeTruthy();
  });
});
