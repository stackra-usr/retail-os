/**
 * Stackra file contract:
 * Purpose: Require separate staging and production identity projects.
 * Boundary: public settings only.
 * Runtime: isomorphic
 * Governing contract: ADR 0206
 */
import { validateIdentitySettings } from "#modules/identity/functions/validate-identity-settings.function";
import type { IdentitySettings } from "#modules/identity/types/identity-settings.type";

/** Staging and production must be separate provider projects. */
export function validateIdentitySettingsPair(
  staging: IdentitySettings,
  production: IdentitySettings,
  options: { allowPlaceholders?: boolean } = {},
): string[] {
  const errors = [
    ...validateIdentitySettings(staging, options).map((error) => "staging: " + error),
    ...validateIdentitySettings(production, options).map((error) => "production: " + error),
  ];
  if (staging.environment !== "staging")
    errors.push("staging file must declare environment staging");
  if (production.environment !== "production") {
    errors.push("production file must declare environment production");
  }
  if (staging.issuer === production.issuer)
    errors.push("staging and production issuers must differ");
  if (staging.clientId === production.clientId) {
    errors.push("staging and production client IDs must differ");
  }
  if (staging.appOrigin === production.appOrigin) {
    errors.push("staging and production app origins must differ");
  }
  return errors;
}
