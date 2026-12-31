/**
 * Stackra file contract:
 * Purpose: Public hosted-identity settings for one environment.
 * Boundary: type only. No secret values.
 * Runtime: isomorphic
 * Governing contract: ADR 0206
 */
export type IdentitySettings = {
  environment: "staging" | "production";
  issuer: string;
  clientId: string;
  idpAdminUrl: string;
  appOrigin: string;
  redirectUri: string;
  postLogoutUri: string;
  returnOrigins: readonly string[];
  selfRegistration: boolean;
  invitationsRequired: boolean;
  mfaRequiredForPrivilegedStaff: boolean;
  confidentialClient: boolean;
  pkce: boolean;
  secretNames: readonly string[];
};
