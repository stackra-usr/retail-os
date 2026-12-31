/**
 * Stackra file contract:
 * Purpose: props of a panel status alert.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Props of a panel status alert. */
export interface PanelAlertProps {
  /** Tone that tells the operator whether the message is an error, a success or a notice. */
  status: "danger" | "success" | "warning" | "accent" | "default";
  /** Heading shown above the alert body. */
  title: string;
  /** Sentence that explains the current panel status. */
  children: string;
}
