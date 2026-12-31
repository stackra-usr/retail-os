/**
 * Stackra file contract:
 * Purpose: props of an overview statistic card.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Props of an overview statistic card. */
export interface StatCardProps {
  /** Caption that names the metric on the overview card. */
  label: string;
  /** Primary figure or short status shown on the card. */
  value: string;
  /** Optional supporting sentence under the figure. */
  hint?: string;
}
