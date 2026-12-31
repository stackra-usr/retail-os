/**
 * Stackra file contract:
 * Purpose: props of the panel shell.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14).
 */

/** Props of the panel shell. */
export interface PanelShellProps {
  /** The panel's name, shown in the header. */
  title: string;
}
