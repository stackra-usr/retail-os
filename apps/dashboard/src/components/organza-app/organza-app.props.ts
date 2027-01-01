/**
 * Stackra file contract:
 * Purpose: props type for `OrganzaApp`.
 * Boundary: type only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
import type { Container } from "@stackra/container";
import type { RouterProviderProps } from "react-router";

export interface OrganzaAppProps {
  readonly container: Container;
  readonly router: RouterProviderProps["router"];
}
