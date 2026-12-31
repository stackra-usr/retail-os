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
  /** Label shown beside the input. */
  label: string;
  /** HTML input type. */
  type?: "text" | "number" | "email" | "password";
  /** Whether the field must be filled. */
  required?: boolean;
  /** Value shown before the operator types. */
  defaultValue?: string;
}
