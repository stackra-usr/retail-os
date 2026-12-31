/**
 * Stackra file contract:
 * Purpose: Parse the public identity settings YAML into the settings object the validators read.
 * Boundary: block mappings, string lists and booleans only. No secret values.
 * Runtime: isomorphic
 * Governing contract: ADR 0206, ADR 0173
 */
import type { IdentitySettings } from "#modules/identity/types/identity-settings.type";

function coerce(value: string): string | boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

/** Parse one identity settings document written as a YAML block mapping. */
export function parseIdentitySettings(text: string): IdentitySettings {
  const result: Record<string, string | boolean | string[]> = {};
  let listKey: string | undefined;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (line.length === 0) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && listKey) {
      const list = result[listKey];
      if (!Array.isArray(list)) throw new Error("identity_settings_list");
      list.push(item[1] ?? "");
      continue;
    }
    const pair = /^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/.exec(line);
    if (!pair) throw new Error("identity_settings_line");
    const key = pair[1] ?? "";
    const value = pair[2] ?? "";
    if (value.length === 0) {
      listKey = key;
      result[key] = [];
      continue;
    }
    listKey = undefined;
    result[key] = coerce(value);
  }
  return result as unknown as IdentitySettings;
}
