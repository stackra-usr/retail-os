/**
 * Stackra file contract:
 * Purpose: exercise the web session adapter with Stackra's BFF and a synthetic issuer.
 * Boundary: no live credentials, no business permissions.
 * Runtime: node (vitest)
 * Governing contract: ADR 0206
 */
import { buildConfig } from "@stackra/config";
import { SecretStore } from "@stackra/config/contracts";
import { IdentityConfig, MemoryIdpAdminDriver } from "@stackra/identity";
import { BffConfig, BffService } from "@stackra/identity/node";
import { afterEach, describe, expect, it } from "@stackra/testing";
import { vi } from "vitest";
import { AuthController } from "#modules/identity/raw/auth.controller";

const origin = "https://pos.example";
const issuer = "https://id.example";
const api = origin + "/api/auth/";
const clientId = "retail-test";
const secrets = new (class extends SecretStore {
  get(name: string) {
    return name === "IDENTITY_BFF_COOKIE_KEY" ? "x".repeat(40) : undefined;
  }
})();
function setup() {
  const bff = new BffService(
    buildConfig(IdentityConfig, { values: { issuer, clientId } }),
    buildConfig(BffConfig, {
      values: { redirectUri: "https://pos.example/api/auth/callback", returnOrigins: [origin] },
      secrets,
    }),
    new MemoryIdpAdminDriver(),
  );
  return new AuthController(bff);
}

afterEach(() => vi.unstubAllGlobals());
describe("staff browser sessions", () => {
  it("requires a session", async () =>
    expect((await setup().handle(new Request(api + "session"))).status).toBe(401));
  it("rejects extra paths", async () =>
    expect((await setup().handle(new Request(api + "other/login"))).status).toBe(404));
  it("restricts the requested login scopes", async () =>
    expect((await setup().handle(new Request(api + "login?scope=extra"))).status).toBe(400));
  it("requires CSRF protection for logout", async () =>
    expect((await setup().handle(new Request(api + "logout", { method: "POST" }))).status).toBe(
      403,
    ));
  it("refuses external redirects", async () =>
    expect(
      (await setup().handle(new Request(api + "login?returnTo=https://other.example"))).status,
    ).toBe(400));
  for (const enrolled of [true, false]) {
    it(
      enrolled
        ? "establishes and ends a member session"
        : "refuses a signed-in user with no membership",
      async () => {
        const controller = setup();
        let nonce = "";
        vi.stubGlobal("fetch", async (req: Request) => {
          if (req.url === issuer + "/.well-known/openid-configuration")
            return Response.json({
              issuer,
              authorization_endpoint: issuer + "/authorize",
              token_endpoint: issuer + "/token",
            });
          if (req.url !== issuer + "/token") throw Error("unexpected provider call");
          const claims = {
            iss: issuer,
            aud: clientId,
            nonce,
            exp: Math.floor(Date.now() / 1000) + 120,
            sid: "session1",
            email: "staff@pos.example",
            "urn:stackra:user_id": "usr_01j9z3k4m5n6p7q8r9s0t1v2w3",
            "urn:stackra:memberships": enrolled
              ? [
                  {
                    scopeId: "scp_01j9z3k4m5n6p7q8r9s0t1v2w4",
                    path: "platform.retail",
                    name: "Retail",
                    roles: ["cashier"],
                  },
                ]
              : [],
          };
          const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
          return Response.json({
            id_token: [part({ alg: "RS256" }), part(claims), "fixture"].join("."),
          });
        });
        const login = await controller.handle(new Request(api + "login"));
        const query = new URL(login.headers.get("location") ?? "").searchParams;
        nonce = query.get("nonce") ?? "";
        expect(query.get("code_challenge_method")).toBe("S256");
        const cookie = login.headers.getSetCookie()[0]?.split(";")[0] ?? "";
        const callback = await controller.handle(
          new Request(api + "callback?code=fixture&state=" + query.get("state"), {
            headers: { cookie },
          }),
        );
        const issued =
          callback.headers.getSetCookie().find((c) => c.startsWith("__Host-stackra_session=")) ??
          "";
        expect(issued).toContain("HttpOnly");
        expect(issued).toContain("Secure");
        const headers = { cookie: issued.split(";")[0] ?? "" };
        const session = await controller.handle(new Request(api + "session", { headers }));
        expect(session.status).toBe(enrolled ? 200 : 403);
        expect(session.headers.get("cache-control")).toContain("no-store");
        const logout = await controller.handle(
          new Request(api + "logout", {
            method: "POST",
            headers: { ...headers, "x-stackra-csrf": "1" },
          }),
        );
        expect(logout.status).toBe(200);
        expect(logout.headers.get("set-cookie")).toContain("Max-Age=0");
      },
    );
  }
});
