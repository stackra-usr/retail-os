/**
 * Stackra file contract:
 * Purpose: app configuration for @retail-os/staff (Organza Staff).
 * Boundary: data only; no function, no environment read and no import of the app's own code.
 * Runtime: node
 * Governing contract: ADR 0295 (decisions 1 and 2); ADR 0294 (rule R12); ADR 0082 (API areas).
 */
export default {
  targets: ["ios", "android"],
  area: "app",
  name: "Organza Staff",
  scheme: "organza-staff",
};
