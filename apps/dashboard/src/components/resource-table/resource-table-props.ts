/**
 * Stackra file contract:
 * Purpose: props of the resource table.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Props of the resource table. */
export interface ResourceTableProps {
  /** Accessible name of the table. */
  caption: string;
  /** Documents the ResourceTableProps columns declaration in this file. */
  columns: readonly string[];
  /** Row cells, already formatted for display. */
  rows: readonly (readonly string[])[];
  /** Documents the ResourceTableProps empty declaration in this file. */
  empty: string;
}
