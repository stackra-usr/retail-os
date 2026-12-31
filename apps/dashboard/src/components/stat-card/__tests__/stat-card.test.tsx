/**
 * Stackra file contract:
 * Purpose: Prove the overview statistic card renders its label and figure.
 * Boundary: jsdom render only.
 * Runtime: browser (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { render, screen } from "@testing-library/react";

import { StatCard } from "#src/components/stat-card";

describe("stat card", () => {
  it("renders the metric label and value", () => {
    render(<StatCard label="Stores" value="2" hint="Available to this session" />);
    expect(screen.getByText("Stores")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByText("Available to this session")).toBeTruthy();
  });
});
