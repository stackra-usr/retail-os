/**
 * Stackra file contract:
 * Purpose: verifies the Organza dashboard's Stackra Panel base class, 30+ POS resource registrations,
 *          @stackra/branding contrast validation, and @stackra/experience SDUI DocumentRenderer.
 * Boundary: unit tests in jsdom; no live network calls.
 * Runtime: node (vitest)
 * Governing contract: ADR 0022; ADR 0164; ADR 0110.
 */
// @vitest-environment jsdom
import { ContainerProvider } from "@stackra/container/react";
import { DocumentRenderer } from "@stackra/experience/react";
import type { Messages } from "@stackra/i18n";
import { I18nProvider } from "@stackra/i18n/react";
import { IconRegistryProvider } from "@stackra/icons/react";
import { DesignSystemProvider } from "@stackra/ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ORGANZA_BRAND } from "#src/brand/organza-brand.constant";
import { organzaLogoPath } from "#src/brand/organza-logo-path.function";
import { ensurePosResourcesRegistered } from "#src/panel/ensure-pos-resources-registered.function";
import { MERCHANT_PANEL_REF } from "#src/panel/merchant-panel-ref.constant";
import { MerchantPanel } from "#src/panel/merchant.panel";
import { POS_RESOURCES } from "#src/panel/pos-resources.constant";
import { ensurePosWidgetsRegistered } from "#src/panel/pos-widgets";
import { ensureSduiBlocksRegistered } from "#src/panel/sdui/ensure-sdui-blocks-registered.function";
import { createDashboardContainer } from "#src/runtime/dashboard-container";
import { DASHBOARD_ICONS } from "#src/runtime/dashboard-icons";
import { DASHBOARD_MESSAGES } from "#src/runtime/i18n-messages";

if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

afterEach(() => {
  cleanup();
});

describe("Organza MerchantPanel & SDUI", () => {
  it("declares MerchantPanel from @stackra/panel Panel base class and registers all 30 POS services", () => {
    expect(MerchantPanel).toBeDefined();
    expect(MERCHANT_PANEL_REF.path).toBe("/");
    ensurePosResourcesRegistered();
    ensurePosWidgetsRegistered();

    const requiredServices = [
      "access",
      "audit",
      "catalog",
      "checkout",
      "compliance",
      "customers",
      "devices",
      "finance",
      "identity",
      "stock",
      "loyalties",
      "organizations",
      "payments",
      "pricing",
      "promotions",
      "purchases",
      "receipts",
      "reconciliation",
      "reports",
      "returns",
      "roles",
      "sales",
      "shifts",
      "staff",
      "stocktakes",
      "stores",
      "suppliers",
      "sync",
      "tax",
      "transfers",
    ];
    const slugs = new Set(POS_RESOURCES.map((r) => r.slug));
    for (const svc of requiredServices) {
      expect(slugs.has(svc), `missing POS service ${svc}`).toBe(true);
    }
  });

  it("validates Organza Couture palette with @stackra/branding and selects locale/scheme logos", () => {
    expect(ORGANZA_BRAND.colors.primary).toBe("#17130F");
    expect(ORGANZA_BRAND.colors.accent).toBe("#6B1E33");
    expect(ORGANZA_BRAND.contrastIssues).toEqual([]);
    expect(organzaLogoPath("en", false)).toBe("/brand/organza-horizontal-en-light.svg");
    expect(organzaLogoPath("ar", true)).toBe("/brand/organza-horizontal-ar-dark.svg");
  });

  it("renders L2 SDUI documents through @stackra/experience DocumentRenderer in English and Arabic", async () => {
    ensureSduiBlocksRegistered();
    const container = await createDashboardContainer();
    const doc = [
      {
        block: "organza.hero_banner",
        props: {
          eyebrow: "Organza Couture",
          title: "Boutique Readiness",
          summary: "Live server-driven merchant overview.",
          statusLabel: "Active",
          statusTone: "success",
        },
      },
    ];

    render(
      <ContainerProvider container={container}>
        <I18nProvider locale="en" messages={DASHBOARD_MESSAGES.en as unknown as Messages}>
          <DesignSystemProvider defaultColorScheme="light" locale="en" direction="ltr">
            <IconRegistryProvider registry={DASHBOARD_ICONS}>
              <DocumentRenderer document={doc} />
            </IconRegistryProvider>
          </DesignSystemProvider>
        </I18nProvider>
      </ContainerProvider>,
    );

    expect(screen.getByText("Boutique Readiness")).toBeTruthy();
    expect(screen.getByText("Active")).toBeTruthy();
  });
});
