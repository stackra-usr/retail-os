/**
 * Stackra file contract:
 * Purpose: props of the resource table.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import type { ReactNode } from "react";

/** Props of the resource table. */
export interface ResourceTableProps {
  /** Accessible name of the table. */
  caption: string;
  /** Column headings, in display order. */
  columns: readonly string[];
  /** Row cells, already formatted for display. */
  rows: readonly (readonly ReactNode[])[];
  /** Sentence shown when the list has no rows. */
  empty: string;
}
