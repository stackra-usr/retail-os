/**
 * Stackra file contract:
 * Purpose: a compact create or action form for panel pages.
 * Boundary: presentation and local submit state.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useState, type FormEvent } from "react";

import type { ResourceFormProps } from "./resource-form-props";

/**
 * Collect named fields and hand them to the page write handler.
 *
 * The form does not call the API itself. Each page owns the mapping from field
 * strings to the generated action input, including numeric conversion.
 */
export function ResourceForm({ title, fields, submitLabel, onSubmit }: ResourceFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    for (const field of fields) values[field.name] = String(data.get(field.name) ?? "");
    setPending(true);
    setError(null);
    try {
      await onSubmit(values);
      event.currentTarget.reset();
    } catch {
      setError("The request was refused. Check the selected store, role and field values.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid max-w-xl gap-3" onSubmit={(event) => void handleSubmit(event)}>
      <h3 className="font-medium">{title}</h3>
      {fields.map((field) => (
        <label key={field.name} className="grid gap-1">
          <span>{field.label}</span>
          <input
            className="border border-border p-2"
            name={field.name}
            type={field.type ?? "text"}
            required={field.required ?? true}
            defaultValue={field.defaultValue}
          />
        </label>
      ))}
      {error ? <p role="alert">{error}</p> : null}
      <button className="border border-border p-2" type="submit" disabled={pending}>
        {submitLabel}
      </button>
    </form>
  );
}
