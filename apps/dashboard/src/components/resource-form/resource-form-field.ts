/**
 * Stackra file contract:
 * Purpose: one labelled field on a resource form.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** One labelled field on a resource form. */
export interface ResourceFormField {
  /** Input name posted with the form. */
  name: string;
  /** Visible label. */
  label: string;
  /** HTML input type. */
  type?: "text" | "number" | "email";
  /** Whether the field must be filled. */
  required?: boolean;
  /** Starting value. */
  defaultValue?: string;
}
