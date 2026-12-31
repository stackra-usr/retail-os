/**
 * Stackra file contract:
 * Purpose: Prove staff access fails closed across membership, tenant, grant, store and outage cases.
 * Boundary: trusted facts only. No live provider.
 * Runtime: node (vitest)
 * Governing contract: ADR 0208
 */
import { describe, expect, it } from "@stackra/testing";
import { StaffAccessService } from "#modules/access/services/staff-access.service";
import { TillAccessService } from "#modules/devices/services/till-access.service";
import { InvitationLifecycleService } from "#modules/staff/services/invitation-lifecycle.service";
import { InvitationService } from "#modules/staff/services/invitation.service";

const access = new StaffAccessService();
const tills = new TillAccessService();
const invitations = new InvitationLifecycleService(new InvitationService());

const base = {
  actorUser: "usr_a",
  actorOrganization: "org_a",
  authorizationAvailable: true,
  iamAllowed: true,
  staff: { user: "usr_a", organization: "org_a", status: "active" as const, role: "cashier" },
  grants: [
    {
      user: "usr_a",
      organization: "org_a",
      store: "sto_1",
      role: "cashier",
      active: true,
    },
  ],
  store: { id: "sto_1", organization: "org_a", status: "open" as const },
  requestedStore: "sto_1",
};

describe("staff access and tenancy", () => {
  it("allows an active cashier at the granted store", () => {
    expect(access.decide(base)).toEqual({ allowed: true, role: "cashier", store: "sto_1" });
  });

  it("refuses no membership, disabled staff, wrong store, wrong tenant and revoked grants", () => {
    expect(access.decide({ ...base, staff: undefined }).allowed).toBe(false);
    const disabled = access.decide({ ...base, staff: { ...base.staff, status: "disabled" } });
    expect(disabled.allowed).toBe(false);
    if (!disabled.allowed) expect(disabled.reason).toBe("disabled");
    const wrongStore = access.decide({ ...base, requestedStore: "sto_2" });
    expect(wrongStore.allowed).toBe(false);
    if (!wrongStore.allowed) expect(wrongStore.reason).toBe("wrong_store");
    const wrongScope = access.decide({
      ...base,
      staff: { ...base.staff, organization: "org_b" },
    });
    expect(wrongScope.allowed).toBe(false);
    if (!wrongScope.allowed) expect(wrongScope.reason).toBe("wrong_tenant");
    const firstGrant = base.grants[0];
    if (firstGrant === undefined) throw new Error("missing grant");
    const revoked = access.decide({
      ...base,
      grants: [{ ...firstGrant, active: false }],
    });
    expect(revoked.allowed).toBe(false);
    if (!revoked.allowed) expect(revoked.reason).toBe("revoked");
  });

  it("lists only granted open stores and hides every store when authorization is unavailable", () => {
    const stores = [
      { id: "sto_1", organization: "org_a", status: "open" as const },
      { id: "sto_2", organization: "org_a", status: "open" as const },
    ];
    expect(access.listableStores(base, stores).map((store) => store.id)).toEqual(["sto_1"]);
    expect(access.listableStores({ ...base, authorizationAvailable: false }, stores)).toEqual([]);
  });

  it("keeps two tenants apart even when store ids collide", () => {
    const collided = access.decide({
      ...base,
      store: { id: "sto_1", organization: "org_b", status: "open" },
    });
    expect(collided.allowed).toBe(false);
    if (!collided.allowed) expect(collided.reason).toBe("wrong_tenant");
  });

  it("accepts an invitation once for the verified recipient and refuses repeats and expiry", () => {
    const invite = { recipient: "staff@example.test", expiresAt: 20, status: "pending" as const };
    expect(invitations.consume(invite, "staff@example.test", 19)).toBe("used");
    expect(() =>
      invitations.consume({ ...invite, status: "used" }, "staff@example.test", 19),
    ).toThrow("invitation_rejected");
    expect(invitations.canAccept(invite, "staff@example.test", 20)).toBe(false);
    expect(invitations.canAccept(invite, "other@example.test", 19)).toBe(false);
  });

  it("enrolls a till only after sign-in, switches staff explicitly and refuses a revoked device", () => {
    const device = { store: "sto_1", state: "enrolled" as const };
    expect(tills.canEnroll({ signedIn: true, accessAllowed: true, store: "sto_1", device })).toBe(
      true,
    );
    expect(tills.canEnroll({ signedIn: false, accessAllowed: true, store: "sto_1", device })).toBe(
      false,
    );
    const switched = tills.switchTo({
      signedIn: true,
      accessAllowed: true,
      pinVerified: true,
      store: "sto_1",
      device,
      session: { staffUserId: "usr_a", locked: false, lastActivityAt: 1 },
      idleMinutes: 15,
      now: 2,
      nextStaff: "usr_b",
    });
    expect(switched).toEqual({ staffUserId: "usr_b", locked: false, clearedPrevious: true });
    expect(
      tills.canResume({
        signedIn: true,
        accessAllowed: true,
        pinVerified: true,
        store: "sto_1",
        device: { store: "sto_1", state: "revoked" },
        session: { staffUserId: "usr_b", locked: false, lastActivityAt: 2 },
        idleMinutes: 15,
        now: 3,
        nextStaff: "usr_b",
      }),
    ).toBe(false);
    expect(tills.isIdleLocked({ locked: false, lastActivityAt: 0 }, 15, 15 * 60_000)).toBe(true);
  });
});
