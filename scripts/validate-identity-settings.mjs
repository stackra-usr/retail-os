#!/usr/bin/env node
/**
 * Validate Retail OS hosted-identity settings. Never reads or prints secret values.
 * Usage: node scripts/validate-identity-settings.mjs [--require-complete]
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireComplete = process.argv.includes("--require-complete");

function coerce(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

function load(name) {
  const text = readFileSync(join(root, "services/pos/identity", name), "utf8");
  const result = {};
  let listKey;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (line.length === 0) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && listKey) {
      result[listKey].push(item[1]);
      continue;
    }
    const pair = /^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`identity settings line is not a mapping: ${name}`);
    if (pair[2].length === 0) {
      listKey = pair[1];
      result[listKey] = [];
      continue;
    }
    listKey = undefined;
    result[pair[1]] = coerce(pair[2]);
  }
  return result;
}

function https(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function originOf(value) {
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

function validate(settings, label) {
  const errors = [];
  const secretKeys = [
    "clientSecret",
    "cookieKey",
    "adminToken",
    "IDENTITY_BFF_CLIENT_SECRET",
    "IDENTITY_BFF_COOKIE_KEY",
    "IDENTITY_IDP_ADMIN_TOKEN",
  ];
  for (const key of secretKeys) {
    if (settings[key]) errors.push(label + ": secret values must not appear in identity settings");
  }
  if (!https(settings.issuer)) errors.push(label + ": issuer must be an https URL");
  if (!https(settings.idpAdminUrl)) errors.push(label + ": idpAdminUrl must be an https URL");
  if (!https(settings.appOrigin) || originOf(settings.appOrigin) !== settings.appOrigin) {
    errors.push(label + ": appOrigin must be an exact https origin");
  }
  if (
    !String(settings.redirectUri).endsWith("/api/auth/callback") ||
    !https(settings.redirectUri)
  ) {
    errors.push(label + ": redirectUri must end in /api/auth/callback");
  }
  if (originOf(settings.redirectUri) !== settings.appOrigin) {
    errors.push(label + ": redirectUri must share the approved app origin");
  }
  if (!https(settings.postLogoutUri) || originOf(settings.postLogoutUri) !== settings.appOrigin) {
    errors.push(label + ": postLogoutUri must share the approved app origin");
  }
  if (
    !Array.isArray(settings.returnOrigins) ||
    settings.returnOrigins.length !== 1 ||
    settings.returnOrigins[0] !== settings.appOrigin
  ) {
    errors.push(label + ": returnOrigins must be the single approved app origin");
  }
  if (settings.selfRegistration !== false)
    errors.push(label + ": selfRegistration must be disabled");
  if (settings.invitationsRequired !== true)
    errors.push(label + ": invitationsRequired must be true");
  if (settings.mfaRequiredForPrivilegedStaff !== true) {
    errors.push(label + ": mfaRequiredForPrivilegedStaff must be true");
  }
  if (settings.confidentialClient !== true)
    errors.push(label + ": confidentialClient must be true");
  if (settings.pkce !== true) errors.push(label + ": pkce must be true");
  for (const name of [
    "IDENTITY_BFF_CLIENT_SECRET",
    "IDENTITY_BFF_COOKIE_KEY",
    "IDENTITY_IDP_ADMIN_TOKEN",
  ]) {
    if (!settings.secretNames?.includes(name)) errors.push(label + ": missing secret name " + name);
  }
  if (requireComplete) {
    if (
      String(settings.issuer).includes("example.invalid") ||
      String(settings.clientId).startsWith("REPLACE_")
    ) {
      errors.push(
        label + ": placeholders remain; a human with provider access must fill public values",
      );
    }
  }
  return errors;
}

const staging = load("staging.settings.yaml");
const production = load("production.settings.yaml");
const errors = [...validate(staging, "staging"), ...validate(production, "production")];
if (staging.environment !== "staging") errors.push("staging file must declare environment staging");
if (production.environment !== "production") {
  errors.push("production file must declare environment production");
}
if (staging.issuer === production.issuer) errors.push("staging and production issuers must differ");
if (staging.clientId === production.clientId)
  errors.push("staging and production client IDs must differ");
if (staging.appOrigin === production.appOrigin) {
  errors.push("staging and production app origins must differ");
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(
  requireComplete
    ? "identity settings complete"
    : "identity settings structurally valid; placeholders still need a human with provider access",
);
