/**
 * Stackra file contract:
 * Purpose: props of a panel page frame.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import type { ReactNode } from "react";

/** Props of a panel page frame. */
export interface PanelPageProps {
  /** Heading shown at the top of the panel page. */
  title: string;
  /** Optional supporting sentence under the heading. */
  description?: string;
  /** Page body: widgets, forms and tables. */
  children: ReactNode;
}
