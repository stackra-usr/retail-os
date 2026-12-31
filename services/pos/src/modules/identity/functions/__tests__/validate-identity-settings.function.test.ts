/**
 * Stackra file contract:
 * Purpose: prove hosted-identity settings stay split, public and invite-only.
 * Boundary: no provider credentials and no live ZITADEL calls.
 * Runtime: node (vitest)
 * Governing contract: ADR 0206
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "@stackra/testing";
import { parseIdentitySettings } from "#modules/identity/functions/parse-identity-settings.function";
import { validateIdentitySettings } from "#modules/identity/functions/validate-identity-settings.function";
import { validateIdentitySettingsPair } from "#modules/identity/functions/validate-identity-settings-pair.function";
import type { IdentitySettings } from "#modules/identity/types/identity-settings.type";

const identityDir = join(dirname(fileURLToPath(import.meta.url)), "../../../../../identity");

function load(name: string): IdentitySettings {
  return parseIdentitySettings(readFileSync(join(identityDir, name), "utf8"));
}

describe("hosted identity settings", () => {
  it("accepts the committed staging and production placeholders", () => {
    const staging = load("staging.settings.yaml");
    const production = load("production.settings.yaml");
    expect(validateIdentitySettingsPair(staging, production, { allowPlaceholders: true })).toEqual(
      [],
    );
  });

  it("rejects leftover placeholders when completeness is required", () => {
    const staging = load("staging.settings.yaml");
    expect(validateIdentitySettings(staging).some((error) => error.includes("placeholders"))).toBe(
      true,
    );
  });

  it("rejects shared projects, open registration and secret values", () => {
    const staging = load("staging.settings.yaml");
    const production = { ...load("production.settings.yaml"), issuer: staging.issuer };
    expect(
      validateIdentitySettingsPair(staging, production, { allowPlaceholders: true }),
    ).toContain("staging and production issuers must differ");
    expect(
      validateIdentitySettings({ ...staging, selfRegistration: true }, { allowPlaceholders: true }),
    ).toContain("selfRegistration must be disabled");
    expect(
      validateIdentitySettings({ ...staging, clientSecret: "nope" } as IdentitySettings, {
        allowPlaceholders: true,
      }),
    ).toContain("secret values must not appear in identity settings");
  });
});
