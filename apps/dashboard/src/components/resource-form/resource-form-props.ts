/**
 * Stackra file contract:
 * Purpose: props of the resource form.
 * Boundary: types only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import type { ResourceFormField } from "./resource-form-field";

/** Props of the resource form. */
export interface ResourceFormProps {
  /** Accessible name of the form. */
  title: string;
  /** Fields rendered in order. */
  fields: readonly ResourceFormField[];
  /** Submit button label. */
  submitLabel: string;
  /** Called with the field values after submit. */
  onSubmit: (values: Record<string, string>) => Promise<void> | void;
}
