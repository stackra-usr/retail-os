/**
 * Stackra file contract:
 * Purpose: a compact create or action form for panel pages, drawn with HeroUI.
 * Boundary: presentation and local submit state.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Alert, Button, Card, Input, Label, TextField } from "@heroui/react";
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
    <Card className="w-full">
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <form className="grid max-w-xl gap-3" onSubmit={(event) => void handleSubmit(event)}>
          {fields.map((field) => (
            <TextField
              key={field.name}
              name={field.name}
              type={field.type ?? "text"}
              isRequired={field.required ?? true}
              {...(field.defaultValue !== undefined ? { defaultValue: field.defaultValue } : {})}
              className="w-full"
            >
              <Label>{field.label}</Label>
              <Input />
            </TextField>
          ))}
          {error ? (
            <Alert status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>{"Request refused"}</Alert.Title>
                <Alert.Description>{error}</Alert.Description>
              </Alert.Content>
            </Alert>
          ) : null}
          <Button type="submit" isDisabled={pending}>
            {submitLabel}
          </Button>
        </form>
      </Card.Content>
    </Card>
  );
}
