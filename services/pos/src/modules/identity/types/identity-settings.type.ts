/**
 * Stackra file contract:
 * Purpose: Public hosted-identity settings for one environment.
 * Boundary: type only. No secret values.
 * Runtime: isomorphic
 * Governing contract: ADR 0206
 */
/** Documents the IdentitySettings declaration in this file. */
export type IdentitySettings = {
  /** Documents the IdentitySettings environment declaration in this file. */
  environment: "staging" | "production";
  /** Documents the IdentitySettings issuer declaration in this file. */
  issuer: string;
  /** Documents the IdentitySettings clientId declaration in this file. */
  clientId: string;
  /** Documents the IdentitySettings idpAdminUrl declaration in this file. */
  idpAdminUrl: string;
  /** Documents the IdentitySettings appOrigin declaration in this file. */
  appOrigin: string;
  /** Documents the IdentitySettings redirectUri declaration in this file. */
  redirectUri: string;
  /** Documents the IdentitySettings postLogoutUri declaration in this file. */
  postLogoutUri: string;
  /** Documents the IdentitySettings returnOrigins declaration in this file. */
  returnOrigins: readonly string[];
  /** Documents the IdentitySettings selfRegistration declaration in this file. */
  selfRegistration: boolean;
  /** Documents the IdentitySettings invitationsRequired declaration in this file. */
  invitationsRequired: boolean;
  /** Documents the IdentitySettings mfaRequiredForPrivilegedStaff declaration in this file. */
  mfaRequiredForPrivilegedStaff: boolean;
  /** Documents the IdentitySettings confidentialClient declaration in this file. */
  confidentialClient: boolean;
  /** Documents the IdentitySettings pkce declaration in this file. */
  pkce: boolean;
  /** Documents the IdentitySettings secretNames declaration in this file. */
  secretNames: readonly string[];
};
