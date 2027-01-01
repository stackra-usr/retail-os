/**
 * Stackra file contract:
 * Purpose: Organza merchant back-office shell built 100% on `@stackra/panel/react`'s `PanelShell`,
 *          `@stackra/ui/react`'s `AppShell`, `Sidebar`, `AppHeader`, `Breadcrumbs`, `SearchField`, `Button`,
 *          `IconButton`, `StatusBadge`, and `@stackra/i18n/react` (LTR English + RTL Arabic).
 * Boundary: shell chrome and navigation only; pages render into `<Outlet />`.
 * Runtime: browser
 * Governing contract: ADR 0164; ADR 0165 (UI through @stackra/ui); ADR 0060 (right-to-left).
 */
import type { I18nKey } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import { Icons } from "#src/runtime/icons.constant";
import { PanelShell } from "@stackra/panel/react";
import type { NavigationItem } from "@stackra/ui/contracts";
import {
  AppHeader,
  AppShell,
  Breadcrumbs,
  Button,
  IconButton,
  SearchField,
  Sidebar,
  StatusBadge,
  Text,
  useDesignSystem,
} from "@stackra/ui/react";
import { useMemo, useState, type ReactElement } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";

import { organzaLogoPath } from "#src/brand/organza-logo-path.function";
import { apiOrigin } from "#src/functions/api-origin.function";
import { MERCHANT_PANEL_REF } from "#src/panel/merchant-panel-ref.constant";
import { POS_RESOURCES } from "#src/panel/pos-resources.constant";
import type { PosServiceResource } from "#src/panel/pos-service-resource.type";
import { readCachedStoreId } from "#src/runtime/read-cached-store-id.function";

const GROUP_ORDER: readonly PosServiceResource["group"][] = [
  "operations",
  "merchandising",
  "growth",
  "supply",
  "finance",
  "platform",
];

/** Organza Merchant Panel layout route. */
export function OrganzaShell(): ReactElement {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const { resolvedColorScheme, setColorScheme } = useDesignSystem();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [navFilter, setNavFilter] = useState("");

  const isDark = resolvedColorScheme === "dark";
  const isArabic = locale.startsWith("ar");
  const storeLabel = isArabic ? "المتجر الإلكتروني" : "Online store";
  const activeStoreId = readCachedStoreId();

  const currentResource = useMemo(
    () =>
      POS_RESOURCES.find(
        (r) => location.pathname === r.path || location.pathname.startsWith(`${r.path}/`),
      ),
    [location.pathname],
  );

  const navItems = useMemo<NavigationItem[]>(() => {
    const query = navFilter.trim().toLowerCase();
    const overviewLabel = t("dashboard::nav.overview" as I18nKey);

    const overviewItem: NavigationItem = {
      id: "overview",
      label: overviewLabel,
      icon: Icons.LayoutDashboard,
      isCurrent: location.pathname === "/",
      onPress: () => {
        setMobileOpen(false);
        void navigate("/");
      },
    };

    const grouped: NavigationItem[] = [];
    if (!query || overviewLabel.toLowerCase().includes(query)) {
      grouped.push(overviewItem);
    }

    for (const group of GROUP_ORDER) {
      const children: NavigationItem[] = POS_RESOURCES.filter((r) => r.group === group)
        .filter((r) => {
          if (!query) return true;
          const label = t(r.navKey as I18nKey).toLowerCase();
          return (
            label.includes(query) ||
            r.slug.includes(query) ||
            r.titleEn.toLowerCase().includes(query) ||
            r.titleAr.includes(query)
          );
        })
        .map((r) => ({
          id: r.slug,
          label: t(r.navKey as I18nKey),
          icon: r.icon,
          isCurrent: location.pathname === r.path || location.pathname.startsWith(`${r.path}/`),
          onPress: () => {
            setMobileOpen(false);
            void navigate(r.path);
          },
        }));

      if (
        group === "growth" &&
        (!query ||
          storeLabel.toLowerCase().includes(query) ||
          "storefront domains pickup".includes(query))
      ) {
        children.unshift({
          id: "storefront",
          label: storeLabel,
          icon: Icons.Globe,
          isCurrent: location.pathname === "/storefront",
          onPress: () => {
            setMobileOpen(false);
            void navigate("/storefront");
          },
        });
      }
      if (children.length > 0) {
        grouped.push({
          id: `group-${group}`,
          label: t(`dashboard::nav.group.${group}` as I18nKey),
          children,
        });
      }
    }

    return grouped;
  }, [location.pathname, navFilter, navigate, t, storeLabel]);

  const breadcrumbItems = useMemo(() => {
    const items: { id: string; label: string; onPress?: () => void }[] = [
      {
        id: "home",
        label: t("dashboard::brand.name" as I18nKey),
        onPress: () => {
          void navigate("/");
        },
      },
    ];
    if (location.pathname === "/storefront") {
      items.push({ id: "storefront", label: storeLabel });
    } else if (currentResource) {
      items.push({
        id: currentResource.slug,
        label: isArabic ? currentResource.titleAr : currentResource.titleEn,
      });
    } else {
      items.push({ id: "overview", label: t("dashboard::nav.overview" as I18nKey) });
    }
    return items;
  }, [currentResource, isArabic, navigate, t, storeLabel, location.pathname]);

  return (
    <PanelShell panel={MERCHANT_PANEL_REF}>
      <AppShell
        isOpen={mobileOpen}
        onOpenChange={setMobileOpen}
        skipLabel={t("dashboard::shell.skip" as I18nKey)}
        header={
          <AppHeader
            label={t("dashboard::brand.name" as I18nKey)}
            startContent={
              <div className="flex items-center gap-3">
                <IconButton
                  variant="ghost"
                  size="sm"
                  icon={Icons.Menu}
                  label={t("dashboard::shell.nav.label" as I18nKey)}
                  className="md:hidden"
                  onPress={() => setMobileOpen(true)}
                />
                <Breadcrumbs items={breadcrumbItems} />
              </div>
            }
            endContent={
              <div className="flex items-center gap-2">
                <StatusBadge tone={activeStoreId ? "success" : "default"}>
                  {activeStoreId
                    ? `${t("dashboard::shell.activeStore" as I18nKey)}: ${activeStoreId}`
                    : t("dashboard::shell.noStore" as I18nKey)}
                </StatusBadge>
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => {
                    void setLocale(isArabic ? "en" : "ar");
                  }}
                >
                  {t("dashboard::shell.locale.switch" as I18nKey)}
                </Button>
                <IconButton
                  variant="ghost"
                  size="sm"
                  icon={isDark ? Icons.Sun : Icons.Moon}
                  label={
                    isDark
                      ? t("dashboard::shell.theme.light" as I18nKey)
                      : t("dashboard::shell.theme.dark" as I18nKey)
                  }
                  onPress={() => setColorScheme(isDark ? "light" : "dark")}
                />
              </div>
            }
          />
        }
        sidebar={
          <Sidebar
            label={t("dashboard::shell.nav.label" as I18nKey)}
            collapsible="none"
            items={navItems}
            startContent={
              <div className="flex flex-col gap-3 px-2 py-2">
                <div className="flex items-center justify-between gap-2">
                  <img
                    src={organzaLogoPath(locale, isDark)}
                    alt={t("dashboard::brand.name" as I18nKey)}
                    className="h-7 w-auto"
                  />
                </div>
                <Text tone="muted">{t("dashboard::brand.tagline" as I18nKey)}</Text>
                <SearchField
                  label={t("dashboard::shell.search.placeholder" as I18nKey)}
                  placeholder={t("dashboard::shell.search.placeholder" as I18nKey)}
                  value={navFilter}
                  onChange={setNavFilter}
                />
              </div>
            }
            endContent={
              <div className="flex flex-col gap-1.5 border-t border-separator px-2 pt-3">
                <Text tone="muted" className="truncate">
                  {t("dashboard::common.apiOrigin" as I18nKey)}: {apiOrigin()}
                </Text>
                <StatusBadge tone="accent">
                  {t("dashboard::shell.session.local" as I18nKey)}
                </StatusBadge>
              </div>
            }
          />
        }
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
          <Outlet />
        </div>
      </AppShell>
    </PanelShell>
  );
}
