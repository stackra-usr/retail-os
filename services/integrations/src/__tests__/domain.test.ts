/**
 * Stackra file contract:
 * Purpose: cross-module policy tests.
 * Boundary: deterministic service rules without persistence.
 * Runtime: node (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { ConnectionService } from "#modules/connections/services/connection.service";
import { ConsentService } from "#modules/consent/services/consent.service";
import { DeliveryService } from "#modules/deliveries/services/delivery.service";
import { ExtensionService } from "#modules/extensions/services/extension.service";
import { InstallationService } from "#modules/installations/services/installation.service";
import { ListingService } from "#modules/marketplace/services/listing.service";
import { RedirectService } from "#modules/oauth/services/redirect.service";
import { PublisherService } from "#modules/publishers/services/publisher.service";
import { SubscriptionService } from "#modules/subscriptions/services/subscription.service";
describe("merchant installation lifecycle", () => {
  const listing = { shelf: "app", publisherActive: true, status: "published" } as const;
  const installation = {
    id: "i",
    app: "books",
    organization: "a",
    state: "active",
    scopes: ["sales.read"],
  } as const;
  const token = {
    installation: "i",
    app: "books",
    organization: "a",
    scopes: ["sales.read", "inventory.read"],
  };
  it("shows reviewed listings from active publishers", () => {
    expect(new PublisherService().canSubmit("p", "p", true, true)).toBe(false);
    expect(
      new ListingService().visible(
        [listing, { ...listing, status: "review" }, { ...listing, publisherActive: false }],
        "app",
      ),
    ).toEqual([listing]);
  });
  it("requires renewed consent on new scopes or major versions", () => {
    const consent = new ConsentService();
    const release = { app: "books", major: 1, scopes: ["sales.read"] };
    expect(consent.decide(release, token.scopes)).toBe("consent");
    expect(consent.decide(release, token.scopes, release)).toBe("compatible");
    expect(consent.decide({ ...release, major: 2 }, token.scopes, release)).toBe("consent");
    expect(consent.decide({ ...release, scopes: token.scopes }, token.scopes, release)).toBe(
      "consent",
    );
    expect(consent.decide({ ...release, scopes: ["admin"] }, token.scopes, release)).toBe("reject");
  });
  it("denies cross-tenant, revoked, unapproved and IAM-rejected calls", () => {
    const service = new InstallationService();
    expect(service.allows(installation, token, "a", "sales.read", true)).toBe(true);
    expect(service.allows(installation, token, "b", "sales.read", true)).toBe(false);
    expect(
      service.allows({ ...installation, state: "revoked" }, token, "a", "sales.read", true),
    ).toBe(false);
    expect(service.allows(installation, token, "a", "inventory.read", true)).toBe(false);
    expect(service.allows(installation, token, "a", "sales.read", false)).toBe(false);
  });
  it("rejects redirect drift and isolates credential references", () => {
    const url = "https://partner.example/callback";
    expect(new RedirectService().registered(url, [url])).toBe(true);
    expect(new RedirectService().registered(url + "/other", [url])).toBe(false);
    expect(
      new ConnectionService().reference(
        { organization: "a", installation: "i", enabled: true, credential: "books:conn_test" },
        "b",
        "i",
      ),
    ).toBeUndefined();
    expect(new ExtensionService().canMount("order", ["order"], false, true)).toBe(false);
  });
  it("checks delivery consent again and bounds retries", () => {
    const events = new SubscriptionService();
    expect(events.deliver("sale.completed", ["sale.completed"], installation.scopes, true)).toBe(
      true,
    );
    expect(events.deliver("sale.completed", ["sale.completed"], installation.scopes, false)).toBe(
      false,
    );
    expect(
      events.deliver("inventory.changed", ["inventory.changed"], installation.scopes, true),
    ).toBe(false);
    const delivery = new DeliveryService();
    expect(delivery.outcome(503, 1, 3)).toBe("retry");
    expect(delivery.outcome(503, 3, 3)).toBe("dead_letter");
    expect(delivery.outcome(410, 1, 3)).toBe("disable");
  });
  it("requires consent, admin and confirmation before activation and keeps revocation final", () => {
    const service = new InstallationService();
    const evidence = {
      authorizedAdmin: true,
      currentConsent: true,
      providerConfirmed: true,
      published: true,
    };
    for (const field of Object.keys(evidence)) {
      expect(() =>
        service.transition("pending", "connect", { ...evidence, [field]: false }),
      ).toThrow();
    }
    const active = service.transition("pending", "connect", evidence);
    expect(active).toBe("active");
    expect(service.transition("active", "pause", evidence)).toBe("paused");
    const revoked = service.transition(active, "revoke", { ...evidence, providerConfirmed: false });
    expect(revoked).toBe("revoked");
    expect(() => service.transition(revoked, "connect", evidence)).toThrow("installation_revoked");
  });
});
