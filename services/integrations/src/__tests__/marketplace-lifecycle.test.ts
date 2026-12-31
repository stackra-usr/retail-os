/**
 * Stackra file contract:
 * Purpose: Prove listing review, store consent, installation and live revocation.
 * Boundary: trusted facts only. No live OAuth or webhook dispatch.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { ConsentService } from "#modules/consent/services/consent.service";
import { DeliveryService } from "#modules/deliveries/services/delivery.service";
import { InstallationService } from "#modules/installations/services/installation.service";
import { joinScopes } from "#modules/marketplace/functions/join-scopes.function";
import { splitScopes } from "#modules/marketplace/functions/split-scopes.function";
import { ListingService } from "#modules/marketplace/services/listing.service";
import { PublisherService } from "#modules/publishers/services/publisher.service";
import { SubscriptionService } from "#modules/subscriptions/services/subscription.service";

describe("marketplace listing, consent and revocation", () => {
  it("hides unreviewed listings and requires publisher ownership", () => {
    const listing = { shelf: "app" as const, publisherActive: true, status: "published" as const };
    expect(
      new ListingService().visible(
        [listing, { ...listing, status: "review" }, { ...listing, publisherActive: false }],
        "app",
      ),
    ).toEqual([listing]);
    expect(new PublisherService().canSubmit("usr_a", "usr_a", true, false)).toBe(true);
    expect(new PublisherService().canSubmit("usr_a", "usr_b", true, false)).toBe(false);
  });

  it("requires fresh consent for a new store scope or major version", () => {
    const consent = new ConsentService();
    const allowed = splitScopes("sales.read,inventory.read,refunds.read");
    const current = { app: "books", major: 1, scopes: ["sales.read"] };
    expect(consent.decide({ app: "books", major: 1, scopes: ["sales.read"] }, allowed)).toBe(
      "consent",
    );
    expect(
      consent.decide({ app: "books", major: 1, scopes: ["sales.read"] }, allowed, current),
    ).toBe("compatible");
    expect(
      consent.decide({ app: "books", major: 2, scopes: ["sales.read"] }, allowed, current),
    ).toBe("consent");
    expect(joinScopes(["sales.read", "sales.read"])).toBe("sales.read");
  });

  it("denies delivery after live revocation and keeps revocation terminal", () => {
    const installations = new InstallationService();
    const evidence = {
      authorizedAdmin: true,
      currentConsent: true,
      providerConfirmed: true,
      published: true,
    };
    const active = installations.transition("pending", "connect", evidence);
    const installation = {
      id: "ins_1",
      app: "books",
      organization: "org_a",
      state: active,
      scopes: ["sales.read"],
    };
    const token = {
      installation: "ins_1",
      app: "books",
      organization: "org_a",
      scopes: ["sales.read"],
    };
    expect(installations.allows(installation, token, "org_a", "sales.read", true)).toBe(true);
    const revoked = installations.transition(active, "revoke", evidence);
    expect(revoked).toBe("revoked");
    expect(
      installations.allows(
        { ...installation, state: "revoked" },
        token,
        "org_a",
        "sales.read",
        true,
      ),
    ).toBe(false);
    expect(
      new SubscriptionService().deliver(
        "sale.completed",
        ["sale.completed"],
        ["sales.read"],
        false,
      ),
    ).toBe(false);
    expect(() => installations.transition("revoked", "connect", evidence)).toThrow(
      "installation_revoked",
    );
    expect(new DeliveryService().outcome(503, 1, 3)).toBe("retry");
    expect(new DeliveryService().outcome(503, 3, 3)).toBe("dead_letter");
  });
});
