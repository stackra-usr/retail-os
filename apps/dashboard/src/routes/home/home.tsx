/**
 * Stackra file contract:
 * Purpose: Organza Merchant Overview route: combines `@stackra/panel/react`'s `<Dashboard>` (live KPI Band),
 *          `@stackra/experience/react`'s `<DocumentRenderer>` (L2 SDUI Operations Briefing & Couture Quick-Access),
 *          and workspace bootstrap / store selection controls built 100% on `@stackra/ui/react`.
 * Boundary: overview page only; no raw HeroUI imports.
 * Runtime: browser
 * Governing contract: ADR 0164; ADR 0307 (rules 18 to 20); ADR 0110 (decision 6); ADR 0165.
 */
import { DocumentRenderer } from "@stackra/experience/react";
import type { I18nKey } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import { Icons } from "#src/runtime/icons.constant";
import { Dashboard } from "@stackra/panel/react";
import {
  Alert,
  Button,
  Card,
  Heading,
  PageHeader,
  Separator,
  StatusBadge,
  Tabs,
  Text,
  TextField,
  toast,
} from "@stackra/ui/react";
import { useMemo, useState, type ReactElement } from "react";
import { useNavigate } from "react-router";

import { ORGANZA_BRAND } from "#src/brand/organza-brand.constant";
import { apiGet } from "#src/functions/api-get.function";
import { apiOrigin } from "#src/functions/api-origin.function";
import { apiSend } from "#src/functions/api-send.function";
import { DASHBOARD_SLOT_REFS } from "#src/panel/dashboard-slot-refs.constant";
import { MERCHANT_PANEL_REF } from "#src/panel/merchant-panel-ref.constant";
import { POS_RESOURCES } from "#src/panel/pos-resources.constant";
import { readCachedStoreId } from "#src/runtime/read-cached-store-id.function";
import { readOperatorToken } from "#src/runtime/read-operator-token.function";
import { writeCachedStoreId } from "#src/runtime/write-cached-store-id.function";
import { writeOperatorToken } from "#src/runtime/write-operator-token.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };
type BootstrapResult = { organizationId: string; storeId: string; staffId: string };

/** Merchant Overview page. */
export function Home(): ReactElement {
  const { t } = useTranslation();
  const tr = (key: string): string => t(key as I18nKey);
  const { locale } = useLocale();
  const navigate = useNavigate();
  const isArabic = locale.startsWith("ar");

  const [tokenInput, setTokenInput] = useState(() => readOperatorToken() ?? "");
  const [orgName, setOrgName] = useState("Organza Couture");
  const [storeName, setStoreName] = useState("Cairo Flagship");
  const [ownerEmail, setOwnerEmail] = useState("owner@organza.store");
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [activeStoreId, setActiveStoreId] = useState<string | null>(() => readCachedStoreId());
  const [notice, setNotice] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const overviewDocument = useMemo(
    () => [
      {
        block: "organza.hero_banner",
        props: {
          eyebrow: isArabic ? "أورجانزا • لوحة عمليات التاجر" : "Organza Couture • Back Office",
          title: isArabic ? "جاهزية متاجر الأزياء ونقاط البيع" : "Boutique & Flagship POS Readiness",
          summary: isArabic
            ? "واجهة مبنية بالكامل على حزمة Stackra UI وPanel وSDUI لمتابعة الفروع والمخزون والمبيعات في لحظتها."
            : "Server-driven merchant console powered 100% by Stackra UI, Panel resources, and Experience SDUI across all 30 POS services.",
          statusLabel: activeStoreId
            ? isArabic
              ? `الفرع النشط: ${activeStoreId}`
              : `Store: ${activeStoreId}`
            : isArabic
              ? "وضع الاستعراض"
              : "Multi-Store Ready",
          statusTone: activeStoreId ? "success" : "accent",
          actionLabel: isArabic ? "فتح كتالوج الأزياء" : "Open Fashion Catalog",
          actionHref: "/catalog",
        },
      },
      {
        block: "organza.action_grid",
        props: {
          title: isArabic ? "المسارات السريعة للعمليات" : "Quick Operational Workspaces",
          cards: [
            {
              title: isArabic ? "المتاجر والفروع" : "Stores & Boutiques",
              description: isArabic
                ? "إدارة الفروع الرئيسية واختيار الفرع النشط."
                : "Manage flagship boutiques, ateliers, and active store scope.",
              icon: Icons.Store,
              href: "/stores",
              badge: "pos.store",
            },
            {
              title: isArabic ? "كتالوج الأزياء" : "Fashion Catalog",
              description: isArabic
                ? "المجموعات الموسمية وجداول المقاسات وأكواد المنتجات."
                : "Seasonal collections, colourways, size grids, and SKUs.",
              icon: Icons.Tag,
              href: "/catalog",
              badge: "pos.catalog",
            },
            {
              title: isArabic ? "المبيعات ونقطة الدفع" : "Sales & Checkout",
              description: isArabic
                ? "عمليات البيع الحية والمرتجعات وإعادة طباعة الإيصالات."
                : "Live till sales, split-tender checkout, returns, and receipts.",
              icon: Icons.ShoppingBag,
              href: "/sales",
              badge: "pos.sale",
            },
            {
              title: isArabic ? "المخزون والجرد" : "Inventory & Stocktakes",
              description: isArabic
                ? "استلام الشحنات وتحويلات الفروع وجرد المخزون."
                : "Real-time stock levels, receiving, transfers, and cycle counts.",
              icon: Icons.Package,
              href: "/stock",
              badge: "pos.inventory",
            },
            {
              title: isArabic ? "العملاء والولاء" : "Customers & Loyalty",
              description: isArabic
                ? "ملفات كبار العملاء ونقاط الولاء والعروض الخاصة."
                : "VIP clienteling, couture loyalty tiers, and private-sale promos.",
              icon: Icons.Users,
              href: "/customers",
              badge: "pos.customer",
            },
            {
              title: isArabic ? "المالية والتقارير" : "Finance & Reporting",
              description: isArabic
                ? "صافي المبيعات والمطابقة والضرائب وسجل التدقيق."
                : "Net sales analytics, shift reconciliation, VAT, and audit trail.",
              icon: Icons.ChartBar,
              href: "/reports",
              badge: "pos.reporting",
            },
          ],
        },
      },
    ],
    [activeStoreId, isArabic],
  );

  const architectureDocument = useMemo(
    () => [
      {
        block: "organza.property_panel",
        props: {
          title: isArabic ? "ملف الهوية والنظام" : "Organza Brand & Stackra Runtime",
          subtitle: isArabic
            ? "القيم المعتمدة من حزمة الهوية وطبقة الرموز"
            : "Verified via @stackra/branding contrast helpers and @stackra/tokens cascade",
          items: [
            { label: "Brand", value: isArabic ? ORGANZA_BRAND.name.ar : ORGANZA_BRAND.name.en },
            { label: "Primary Ink", value: `${ORGANZA_BRAND.colors.primary} (on: ${ORGANZA_BRAND.onPrimary})` },
            { label: "Merchandising Burgundy", value: `${ORGANZA_BRAND.colors.accent} (on: ${ORGANZA_BRAND.onAccent})` },
            {
              label: "Contrast Check",
              value:
                ORGANZA_BRAND.contrastIssues.length === 0
                  ? "WCAG Pass (0 refusals)"
                  : String(ORGANZA_BRAND.contrastIssues.length),
            },
            { label: "POS Services Registered", value: `${POS_RESOURCES.length} resources (@stackra/panel)` },
            { label: "API Origin", value: apiOrigin() },
          ],
        },
      },
      {
        block: "organza.notice_banner",
        props: {
          tone: "accent",
          title: isArabic ? "واجهة مدفوعة بالخادم (SDUI)" : "Server-Driven UI Active",
          description: isArabic
            ? "كل مورد في القائمة الجانبية مُعرّف عبر @stackra/panel و@stackra/clients ويُعرض عبر ResourceListPage وDocumentRenderer."
            : "Every sidebar service is declared with @stackra/panel resource() + registerResources() and rendered via ResourceListPage and @stackra/experience DocumentRenderer.",
        },
      },
    ],
    [isArabic],
  );

  async function runBootstrap(): Promise<void> {
    setBusy(true);
    setApiError(null);
    setNotice(null);
    try {
      const created = await apiSend<BootstrapResult>("/app/bootstrap", {
        organizationName: orgName,
        storeName,
        ownerEmail,
      });
      writeCachedStoreId(created.storeId);
      setActiveStoreId(created.storeId);
      setNotice(`Bootstrapped org ${created.organizationId} with store ${created.storeId}.`);
      toast.success("Workspace bootstrapped");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Bootstrap failed");
    } finally {
      setBusy(false);
    }
  }

  async function loadStores(): Promise<void> {
    setBusy(true);
    setApiError(null);
    try {
      const res = await apiGet<StoreList>("/app/stores");
      setStores(res.stores ?? []);
      setNotice(`Loaded ${(res.stores ?? []).length} store(s) from POS API.`);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Could not load stores");
    } finally {
      setBusy(false);
    }
  }

  async function selectStore(storeId: string): Promise<void> {
    setBusy(true);
    setApiError(null);
    try {
      await apiSend("/app/stores/select", { storeId });
      writeCachedStoreId(storeId);
      setActiveStoreId(storeId);
      setNotice(`Selected active store ${storeId}.`);
      toast.success("Active store updated");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Could not select store");
    } finally {
      setBusy(false);
    }
  }

  async function seedCatalog(): Promise<void> {
    setBusy(true);
    setApiError(null);
    try {
      await apiSend("/app/catalog/seed", activeStoreId ? { storeId: activeStoreId } : {});
      setNotice("Seeded demo fashion catalog into the active store.");
      toast.success("Demo catalog seeded");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Catalog seed failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("dashboard::overview.title")}
        description={tr("dashboard::overview.subtitle")}
        actions={[
          {
            id: "stores",
            label: tr("dashboard::nav.stores"),
            icon: Icons.Store,
            onPress: () => {
              void navigate("/stores");
            },
          },
          {
            id: "catalog",
            label: tr("dashboard::nav.catalog"),
            icon: Icons.Tag,
            onPress: () => {
              void navigate("/catalog");
            },
          },
        ]}
      />

      {apiError ? <Alert tone="danger" title="API Error" description={apiError} /> : null}
      {notice ? <Alert tone="success" title="Updated" description={notice} /> : null}

      <Tabs
        items={[
          {
            id: "kpis",
            label: tr("dashboard::overview.tab.kpis"),
            content: (
              <div className="flex flex-col gap-6 pt-4">
                <Dashboard panel={MERCHANT_PANEL_REF} slots={DASHBOARD_SLOT_REFS} />
                <DocumentRenderer
                  document={overviewDocument}
                  onNavigate={(href) => {
                    void navigate(href);
                  }}
                />
              </div>
            ),
          },
          {
            id: "setup",
            label: tr("dashboard::overview.tab.setup"),
            content: (
              <div className="grid gap-6 pt-4 lg:grid-cols-2">
                <Card>
                  <div className="flex flex-col gap-4 p-5">
                    <div>
                      <Heading level={3}>{tr("dashboard::overview.token.title")}</Heading>
                      <Text tone="muted">
                        {"Store an operator bearer token for authenticated POS API calls."}
                      </Text>
                    </div>
                    <TextField
                      label="Bearer token"
                      value={tokenInput}
                      onChange={setTokenInput}
                      placeholder="dev-owner-token"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onPress={() => {
                          writeOperatorToken(tokenInput);
                          setNotice("Operator token saved in session storage.");
                        }}
                      >
                        {tr("dashboard::overview.token.save")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onPress={() => {
                          writeOperatorToken(null);
                          setTokenInput("");
                          setNotice("Operator token cleared.");
                        }}
                      >
                        {tr("dashboard::overview.token.clear")}
                      </Button>
                    </div>
                    <Separator />
                    <div>
                      <Heading level={4}>{tr("dashboard::overview.seed.title")}</Heading>
                      <Text tone="muted">{tr("dashboard::overview.seed.desc")}</Text>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" isDisabled={busy} onPress={() => void seedCatalog()}>
                        {tr("dashboard::overview.seed.title")}
                      </Button>
                      <Button variant="ghost" size="sm" isDisabled={busy} onPress={() => void loadStores()}>
                        {tr("dashboard::common.refresh")}
                      </Button>
                    </div>
                  </div>
                </Card>

                <Card>
                  <div className="flex flex-col gap-4 p-5">
                    <div>
                      <Heading level={3}>{tr("dashboard::overview.bootstrap.title")}</Heading>
                      <Text tone="muted">{tr("dashboard::overview.bootstrap.desc")}</Text>
                    </div>
                    <TextField label="Organization name" value={orgName} onChange={setOrgName} />
                    <TextField label="Flagship store name" value={storeName} onChange={setStoreName} />
                    <TextField label="Owner email" value={ownerEmail} onChange={setOwnerEmail} />
                    <div>
                      <Button variant="primary" size="sm" isDisabled={busy} onPress={() => void runBootstrap()}>
                        {tr("dashboard::overview.bootstrap.title")}
                      </Button>
                    </div>
                    {stores.length > 0 ? (
                      <>
                        <Separator />
                        <Heading level={4}>{tr("dashboard::overview.store.select")}</Heading>
                        <div className="flex flex-wrap gap-2">
                          {stores.map((store) => (
                            <Button
                              key={store.id}
                              size="sm"
                              variant={activeStoreId === store.id ? "primary" : "secondary"}
                              onPress={() => void selectStore(store.id)}
                            >
                              {store.name}
                            </Button>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                </Card>
              </div>
            ),
          },
          {
            id: "briefing",
            label: tr("dashboard::overview.tab.briefing"),
            content: (
              <div className="flex flex-col gap-6 pt-4">
                <DocumentRenderer
                  document={architectureDocument}
                  onNavigate={(href) => {
                    void navigate(href);
                  }}
                />
                <Card>
                  <div className="flex flex-col gap-3 p-5">
                    <Heading level={3}>
                      {isArabic
                        ? "خريطة خدمات نقاط البيع (30 خدمة)"
                        : "Registered POS Service Modules (30 + Integrations)"}
                    </Heading>
                    <div className="flex flex-wrap gap-2">
                      {POS_RESOURCES.map((item) => (
                        <StatusBadge key={item.slug} tone="default">
                          {isArabic ? item.titleAr : item.titleEn}
                        </StatusBadge>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
