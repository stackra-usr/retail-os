/**
 * Stackra file contract:
 * Purpose: Validate public hosted-identity settings for one environment without reading secret values.
 * Boundary: public issuer, client id, origins and policy flags only. Secret names are allowed; values are not.
 * Runtime: isomorphic
 * Governing contract: ADR 0206, ADR 0173
 */
import type { IdentitySettings } from "#modules/identity/types/identity-settings.type";

const SECRET_VALUE_KEYS = [
  "clientSecret",
  "cookieKey",
  "adminToken",
  "IDENTITY_BFF_CLIENT_SECRET",
  "IDENTITY_BFF_COOKIE_KEY",
  "IDENTITY_IDP_ADMIN_TOKEN",
] as const;

const REQUIRED_SECRET_NAMES = [
  "IDENTITY_BFF_CLIENT_SECRET",
  "IDENTITY_BFF_COOKIE_KEY",
  "IDENTITY_IDP_ADMIN_TOKEN",
] as const;

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function originOf(value: string): string | undefined {
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

/** Collect every public-settings defect. An empty list means the file is structurally valid. */
export function validateIdentitySettings(
  settings: IdentitySettings,
  options: { allowPlaceholders?: boolean } = {},
): string[] {
  const errors: string[] = [];
  const allowPlaceholders = options.allowPlaceholders === true;
  const record = settings as IdentitySettings & Record<string, unknown>;

  if (settings.environment !== "staging" && settings.environment !== "production") {
    errors.push("environment must be staging or production");
  }
  for (const key of SECRET_VALUE_KEYS) {
    if (key in record && record[key] !== undefined && record[key] !== "") {
      errors.push("secret values must not appear in identity settings");
      break;
    }
  }
  if (!isHttpsUrl(settings.issuer)) errors.push("issuer must be an https URL");
  if (!isHttpsUrl(settings.idpAdminUrl)) errors.push("idpAdminUrl must be an https URL");
  if (!isHttpsUrl(settings.appOrigin) || originOf(settings.appOrigin) !== settings.appOrigin) {
    errors.push("appOrigin must be an exact https origin");
  }
  if (!settings.redirectUri.endsWith("/api/auth/callback") || !isHttpsUrl(settings.redirectUri)) {
    errors.push("redirectUri must be the exact https callback ending in /api/auth/callback");
  }
  if (originOf(settings.redirectUri) !== settings.appOrigin) {
    errors.push("redirectUri must share the approved app origin");
  }
  if (
    !isHttpsUrl(settings.postLogoutUri) ||
    originOf(settings.postLogoutUri) !== settings.appOrigin
  ) {
    errors.push("postLogoutUri must be an https URL on the approved app origin");
  }
  if (
    !Array.isArray(settings.returnOrigins) ||
    settings.returnOrigins.length !== 1 ||
    settings.returnOrigins[0] !== settings.appOrigin
  ) {
    errors.push("returnOrigins must be the single approved app origin");
  }
  if (settings.selfRegistration !== false) errors.push("selfRegistration must be disabled");
  if (settings.invitationsRequired !== true) errors.push("invitationsRequired must be true");
  if (settings.mfaRequiredForPrivilegedStaff !== true) {
    errors.push("mfaRequiredForPrivilegedStaff must be true");
  }
  if (settings.confidentialClient !== true) errors.push("confidentialClient must be true");
  if (settings.pkce !== true) errors.push("pkce must be true");
  for (const name of REQUIRED_SECRET_NAMES) {
    if (!settings.secretNames.includes(name)) errors.push("missing secret name " + name);
  }
  if (!allowPlaceholders) {
    if (settings.issuer.includes("example.invalid") || settings.clientId.startsWith("REPLACE_")) {
      errors.push("placeholders remain; a human with provider access must fill public values");
    }
  } else if (!settings.clientId) {
    errors.push("clientId is required");
  }
  return errors;
}
