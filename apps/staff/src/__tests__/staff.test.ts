/**
 * Stackra file contract:
 * Purpose: Unit tests for Organza Staff Panel, SDUI, i18n, and POS store.
 * Boundary: Test suite only.
 * Runtime: node
 * Governing contract: ADR 0294; ADR 0302.
 */
import { kindOf } from "@stackra/container";
import { ApiArea } from "@stackra/contracts";
import { Locale } from "@stackra/i18n";
import { describe, expect, it } from "vitest";

import { buildFloorHomeDocument } from "#src/experience/floor-home.document";
import { apiOrigin } from "#src/functions/api-origin.function";
import { setApiOrigin } from "#src/functions/set-api-origin.function";
import { staffStore } from "#src/functions/staff-store";
import { isRtlLocale } from "#src/i18n/is-rtl-locale";
import { messagesFor } from "#src/i18n/messages";
import { StaffPanel } from "#src/panel/staff.panel";

describe("Organza Staff — Stackra Panel, SDUI, i18n, and Floor Flows", () => {
  it("declares StaffPanel via @stackra/panel on ApiArea.App", () => {
    const meta = kindOf(StaffPanel);
    expect(meta?.kind).toBe("panel");
    expect(meta?.options).toMatchObject({ path: "/", area: ApiArea.App });
  });

  it("defaults POS API origin to https://api.figentra.store/pos and allows override", () => {
    setApiOrigin("");
    expect(apiOrigin()).toBe("https://api.figentra.store/pos");
    setApiOrigin("https://custom.example.com/pos/");
    expect(apiOrigin()).toBe("https://custom.example.com/pos");
    setApiOrigin("");
  });

  it("provides English (LTR) and Arabic (RTL) catalogues without Figentra references", () => {
    const en = messagesFor(Locale.En);
    const ar = messagesFor(Locale.Ar);
    expect(isRtlLocale(Locale.En)).toBe(false);
    expect(isRtlLocale(Locale.Ar)).toBe(true);
    expect(JSON.stringify(en).toLowerCase()).not.toContain("figentra");
    expect(JSON.stringify(ar).toLowerCase()).not.toContain("figentra");
  });

  it("builds a valid L2 SDUI Floor Home document with all 5 Organza blocks", () => {
    const state = staffStore.getStaffState();
    const t = ((key: string) => key) as never;
    const doc = buildFloorHomeDocument(state, t, false);
    const blocks = doc.map((n) => n.block);
    expect(blocks).toContain("staff.hero_banner");
    expect(blocks).toContain("staff.kpi_band");
    expect(blocks).toContain("staff.target_meter");
    expect(blocks).toContain("staff.quick_actions");
    expect(blocks).toContain("staff.alert_strip");
  });

  it("supports PIN and invitation sign-in validation and session lock", async () => {
    const badPin = await staffStore.signInWithPin("123", "br-zamalek");
    expect(badPin.ok).toBe(false);
    const goodPin = await staffStore.signInWithPin("482910", "br-zamalek");
    expect(goodPin.ok).toBe(true);
    staffStore.lockSession();
    expect(staffStore.getStaffState().session.signedIn).toBe(false);
    const inviteRes = await staffStore.acceptInvitationSignIn(
      "ORG-INV-2027",
      "Nadia Karim",
      "br-newcairo",
    );
    expect(inviteRes.ok).toBe(true);
    expect(staffStore.getStaffState().session.staffName).toBe("Nadia Karim");
  });

  it("handles shift clock out/in, transfer creation, stocktake counting, loyalty, and barcode lookup", async () => {
    await staffStore.clockOutShift();
    expect(staffStore.getStaffState().activeShift).toBeNull();
    await staffStore.clockInShift(3000);
    expect(staffStore.getStaffState().activeShift?.openingFloatEgp).toBe(3000);

    const beforeTransfers = staffStore.getStaffState().transfers.length;
    const tr = await staffStore.createTransferRequest({
      sku: "ORG-SLK-001",
      fromBranchId: "br-newcairo",
      toBranchId: "br-zamalek",
      quantity: 2,
    });
    expect(tr.ok).toBe(true);
    expect(staffStore.getStaffState().transfers.length).toBe(beforeTransfers + 1);

    staffStore.updateStocktakeCount("ORG-ACC-009", 5);
    expect(
      staffStore.getStaffState().stocktake.lines.find((l) => l.sku === "ORG-ACC-009")?.counted,
    ).toBe(5);
    await staffStore.postActiveStocktake();
    expect(staffStore.getStaffState().stocktake.status).toBe("posted");

    const firstClient = staffStore.getStaffState().clients[0];
    expect(firstClient).toBeDefined();
    if (!firstClient) return;
    const beforePts = firstClient.points;
    await staffStore.adjustClientLoyalty(firstClient.id, 50);
    expect(staffStore.getStaffState().clients[0]?.points).toBe(beforePts + 50);

    const found = staffStore.findGarmentByCode("6221004820014");
    expect(found?.sku).toBe("ORG-SLK-001");
    expect(staffStore.lowStockForBranch(staffStore.getStaffState()).length).toBeGreaterThanOrEqual(
      0,
    );
  });
});
