/**
 * Stackra file contract:
 * Purpose: Prove the panel shell lists every merchant resource and renders the outlet.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";

import { PanelShell } from "#src/components/panel-shell";

describe("panel shell", () => {
  it("lists operational resources and the current page", () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<PanelShell title="Retail OS" />}>
            <Route path="/" element={<p>{"Overview body"}</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Retail OS" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Devices" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Receipts" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Loyalty" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Staff" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Deliveries" })).toBeTruthy();
    expect(screen.getByText("Overview body")).toBeTruthy();
  });
});
