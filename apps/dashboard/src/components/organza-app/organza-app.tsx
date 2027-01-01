/**
 * Stackra file contract:
 * Purpose: root React component mounting Stackra's `ContainerProvider`, `I18nProvider`, `DesignSystemProvider`,
 *          `IconRegistryProvider`, `ToastProvider`, and React Router.
 * Boundary: provider composition only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0080; ADR 0060; ADR 0305.
 */
import { ContainerProvider } from "@stackra/container/react";
import type { Messages } from "@stackra/i18n";
import { I18nProvider } from "@stackra/i18n/react";
import { IconRegistryProvider } from "@stackra/icons/react";
import { DesignSystemProvider, ToastProvider } from "@stackra/ui/react";
import { useState, type ReactElement } from "react";
import { RouterProvider } from "react-router";

import type { OrganzaAppProps } from "#src/components/organza-app/organza-app.props";
import { DASHBOARD_ICONS } from "#src/runtime/dashboard-icons";
import type { DashboardLocale } from "#src/runtime/dashboard-locale.type";
import { DASHBOARD_MESSAGES } from "#src/runtime/i18n-messages";

/** Root application component managing locale (EN LTR / AR RTL) and Stackra providers. */
export function OrganzaApp({ container, router }: OrganzaAppProps): ReactElement {
  const [locale, setLocaleState] = useState<DashboardLocale>("en");
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <ContainerProvider container={container}>
      <I18nProvider
        locale={locale}
        messages={DASHBOARD_MESSAGES[locale] as unknown as Messages}
        setLocale={async (next) => {
          setLocaleState(next.startsWith("ar") ? "ar" : "en");
        }}
      >
        <DesignSystemProvider defaultColorScheme="light" locale={locale} direction={direction}>
          <IconRegistryProvider registry={DASHBOARD_ICONS}>
            <ToastProvider dismissLabel="Dismiss" />
            <RouterProvider router={router} />
          </IconRegistryProvider>
        </DesignSystemProvider>
      </I18nProvider>
    </ContainerProvider>
  );
}
