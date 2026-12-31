/**
 * Stackra file contract:
 * Purpose: Check a verified app token against a live installation and the IAM decision.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the InstallationService declaration in this file. */
export class InstallationService extends Service {
  /** Revocation is terminal. A new install needs a new grant and ID. */
  transition(
    state: "pending" | "active" | "paused" | "revoked",
    operation: "connect" | "pause" | "revoke",
    evidence: {
      authorizedAdmin: boolean;
      currentConsent: boolean;
      providerConfirmed: boolean;
      published: boolean;
    },
  ): "active" | "paused" | "revoked" {
    if (!evidence.authorizedAdmin) throw new Error("admin_required");
    if (operation === "revoke") return "revoked";
    if (state === "revoked") throw new Error("installation_revoked");
    if (operation === "pause" && state === "active") return "paused";
    if (operation !== "connect" || state === "active") throw new Error("invalid_transition");
    if (!evidence.published || !evidence.currentConsent || !evidence.providerConfirmed)
      throw new Error("connection_not_ready");
    return "active";
  }

  /** Documents the InstallationService allows declaration in this file. */
  allows(
    installation: {
      id: string;
      organization: string;
      app: string;
      state: "active" | "paused" | "revoked";
      scopes: readonly string[];
    },
    token: { installation: string; app: string; organization: string; scopes: readonly string[] },
    organization: string,
    scope: string,
    iamAllowed: boolean,
  ): boolean {
    return (
      iamAllowed === true &&
      installation.state === "active" &&
      !!organization &&
      !!installation.id &&
      !!installation.app &&
      !!scope &&
      installation.organization === organization &&
      token.organization === organization &&
      token.installation === installation.id &&
      token.app === installation.app &&
      installation.scopes.includes(scope) &&
      token.scopes.includes(scope)
    );
  }
}
