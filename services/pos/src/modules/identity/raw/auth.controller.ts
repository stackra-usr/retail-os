/**
 * Stackra file contract:
 * Purpose: mount Stackra's web authentication flow for Retail OS.
 * Boundary: establish identity only. Store access requires a separate active staff grant.
 * Runtime: node
 * Governing contract: ADR 0206, ADR 0294
 */
import { Controller } from "@stackra/app/server";
import type { BffService } from "@stackra/identity/node";
import { identityMocked } from "#modules/identity/functions/identity-mocked.function";

/** Serve the browser session endpoints and the local identity stand-in. */
export class AuthController extends Controller({ path: "/api/auth/*" }) {
  private readonly bff: BffService;

  constructor(bff: BffService) {
    super();
    this.bff = bff;
  }

  /** Documents the AuthController handle declaration in this file. */
  async handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/auth/mock") {
      const headers = { "cache-control": "private, no-store" };
      if (request.method !== "GET") return new Response(null, { status: 405, headers });
      if (!identityMocked()) return new Response(null, { status: 404, headers });
      return Response.json(
        {
          mocked: true,
          provider: "local",
          issuer: "https://zitadel-staging.example.invalid",
          loginPath: "/api/auth/login",
          sessionPath: "/api/auth/session",
          tokenHint: "authorization Bearer from stackra dev token",
        },
        { headers },
      );
    }
    if (!/^\/api\/auth\/(login|callback|session|logout)$/.test(url.pathname)) {
      return new Response(null, { status: 404 });
    }
    if (url.pathname === "/api/auth/login") {
      for (const key of url.searchParams.keys()) {
        if (key !== "returnTo") return new Response(null, { status: 400 });
      }
    }
    if (url.pathname === "/api/auth/session" && request.method === "GET") {
      const session = await this.bff.sessionOf(request);
      const headers = { "cache-control": "private, no-store" };
      if (!session) return new Response(null, { status: 401, headers });
      const { memberships } = session.user;
      if (!memberships.length) return new Response(null, { status: 403, headers });
      return Response.json({ user: session.user }, { headers });
    }
    return this.bff.handle(request);
  }
}
