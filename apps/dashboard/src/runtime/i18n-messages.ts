/**
 * Stackra file contract:
 * Purpose: English (LTR) and Arabic (RTL) `Messages` catalogues for `@stackra/i18n`'s `I18nProvider`, organized by
 *          namespace (`dashboard`, `pos`, `integrations`, `widgets`) with nested dot-paths matching `resourceLabel`
 *          and `widgetTitle`.
 * Boundary: static translation catalogues only; no network calls.
 * Runtime: isomorphic
 * Governing contract: ADR 0080; ADR 0060 (right-to-left); ADR 0307 (rule 6).
 */
import type { Messages } from "@stackra/i18n";
import panelAr from "@stackra/panel/assets/lang/ar/panel.json";
import panelEn from "@stackra/panel/assets/lang/en/panel.json";
import uiAr from "@stackra/ui/assets/lang/ar/ui.json";
import uiEn from "@stackra/ui/assets/lang/en/ui.json";

import { POS_RESOURCES } from "#src/panel/pos-resources.constant";

import type { DashboardLocale } from "#src/runtime/dashboard-locale.type";

function nest(flat: Record<string, string>): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [dotPath, value] of Object.entries(flat)) {
    const parts = dotPath.split(".");
    let cur: Record<string, unknown> = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!part) continue;
      if (typeof cur[part] !== "object" || cur[part] === null) {
        cur[part] = {};
      }
      cur = cur[part] as Record<string, unknown>;
    }
    const last = parts.at(-1);
    if (last) cur[last] = value;
  }
  return root;
}

const EN_DASHBOARD = nest({
  "brand.name": "Organza",
  "brand.tagline": "Fashion Retail Operations",
  "shell.nav.label": "Merchant navigation",
  "shell.skip": "Skip to content",
  "shell.activeStore": "Active Store",
  "shell.noStore": "No store selected",
  "shell.theme.light": "Light",
  "shell.theme.dark": "Dark",
  "shell.locale.switch": "العربية",
  "shell.search.placeholder": "Jump to service or resource…",
  "shell.session.local": "Operator session",
  "nav.group.operations": "Operations",
  "nav.group.merchandising": "Merchandising",
  "nav.group.growth": "Customers & Channels",
  "nav.group.supply": "Supply Chain",
  "nav.group.finance": "Finance & Governance",
  "nav.group.platform": "Platform & Access",
  "nav.overview": "Overview",
  "nav.stores": "Stores",
  "nav.sales": "Sales",
  "nav.checkout": "Checkout",
  "nav.returns": "Returns",
  "nav.receipts": "Receipts",
  "nav.shifts": "Shifts",
  "nav.catalog": "Catalog",
  "nav.pricing": "Pricing",
  "nav.stock": "Inventory",
  "nav.stocktakes": "Stocktakes",
  "nav.transfers": "Transfers",
  "nav.customers": "Customers",
  "nav.loyalties": "Loyalty",
  "nav.promotions": "Promotions",
  "nav.marketplace": "Marketplace",
  "nav.deliveries": "Deliveries",
  "nav.suppliers": "Suppliers",
  "nav.purchases": "Purchasing",
  "nav.finance": "Finance",
  "nav.payments": "Payments",
  "nav.reconciliation": "Reconciliation",
  "nav.tax": "Tax",
  "nav.reports": "Reporting",
  "nav.compliance": "Compliance",
  "nav.audit": "Audit Log",
  "nav.staff": "Staff",
  "nav.roles": "Roles",
  "nav.access": "Access Control",
  "nav.identity": "Identity",
  "nav.organizations": "Organizations",
  "nav.devices": "Devices",
  "nav.sync": "Sync",
  "overview.title": "Merchant Overview",
  "overview.subtitle": "Live atelier & flagship store posture across your Organza network.",
  "overview.tab.kpis": "Live Operations",
  "overview.tab.setup": "Workspace Setup",
  "overview.tab.briefing": "SDUI Briefing",
  "overview.bootstrap.title": "Bootstrap First Owner",
  "overview.bootstrap.desc": "Create the initial organization, flagship store, and owner profile on the live POS API.",
  "overview.store.select": "Select Active Store",
  "overview.seed.title": "Seed Demo Fashion Catalog",
  "overview.seed.desc": "Populate sample Organza couture SKUs, sizes, and opening stock levels.",
  "overview.token.title": "Operator Token",
  "overview.token.save": "Store Token",
  "overview.token.clear": "Clear Token",
  "common.create": "Create",
  "common.refresh": "Refresh",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.empty.title": "No records yet",
  "common.empty.desc": "Records from the live POS API will appear here once created or synced.",
  "common.apiOrigin": "API Endpoint",
});

const AR_DASHBOARD = nest({
  "brand.name": "أورجانزا",
  "brand.tagline": "إدارة متاجر الأزياء",
  "shell.nav.label": "قائمة التاجر",
  "shell.skip": "الانتقال إلى المحتوى",
  "shell.activeStore": "المتجر النشط",
  "shell.noStore": "لم يتم اختيار متجر",
  "shell.theme.light": "فاتح",
  "shell.theme.dark": "داكن",
  "shell.locale.switch": "English",
  "shell.search.placeholder": "ابحث عن خدمة أو مورد…",
  "shell.session.local": "جلسة المشغّل",
  "nav.group.operations": "العمليات",
  "nav.group.merchandising": "المنتجات والمخزون",
  "nav.group.growth": "العملاء والقنوات",
  "nav.group.supply": "سلسلة التوريد",
  "nav.group.finance": "المالية والحوكمة",
  "nav.group.platform": "المنصة والصلاحيات",
  "nav.overview": "نظرة عامة",
  "nav.stores": "المتاجر",
  "nav.sales": "المبيعات",
  "nav.checkout": "نقطة الدفع",
  "nav.returns": "المرتجعات",
  "nav.receipts": "الإيصالات",
  "nav.shifts": "الورديات",
  "nav.catalog": "الكتالوج",
  "nav.pricing": "التسعير",
  "nav.stock": "المخزون",
  "nav.stocktakes": "الجرد",
  "nav.transfers": "التحويلات",
  "nav.customers": "العملاء",
  "nav.loyalties": "الولاء",
  "nav.promotions": "العروض",
  "nav.marketplace": "سوق التطبيقات",
  "nav.deliveries": "التسليمات",
  "nav.suppliers": "الموردون",
  "nav.purchases": "المشتريات",
  "nav.finance": "المالية",
  "nav.payments": "المدفوعات",
  "nav.reconciliation": "المطابقة",
  "nav.tax": "الضرائب",
  "nav.reports": "التقارير",
  "nav.compliance": "الامتثال",
  "nav.audit": "سجل التدقيق",
  "nav.staff": "الموظفون",
  "nav.roles": "الأدوار",
  "nav.access": "التحكم بالوصول",
  "nav.identity": "الهوية",
  "nav.organizations": "المنظمات",
  "nav.devices": "الأجهزة",
  "nav.sync": "المزامنة",
  "overview.title": "نظرة عامة على المتجر",
  "overview.subtitle": "متابعة حية للفروع والمبيعات والمخزون عبر شبكة أورجانزا.",
  "overview.tab.kpis": "العمليات الحية",
  "overview.tab.setup": "إعداد المساحة",
  "overview.tab.briefing": "الموجز الذكي",
  "overview.bootstrap.title": "تهيئة المالك الأول",
  "overview.bootstrap.desc": "إنشاء المنظمة والفرع الرئيسي وحساب المالك مباشرة عبر واجهة نقاط البيع.",
  "overview.store.select": "اختيار المتجر النشط",
  "overview.seed.title": "إضافة كتالوج تجريبي",
  "overview.seed.desc": "تعبئة منتجات أزياء أورجانزا ومقاساتها وأرصدة المخزون الافتتاحية.",
  "overview.token.title": "رمز الجلسة",
  "overview.token.save": "حفظ الرمز",
  "overview.token.clear": "مسح الرمز",
  "common.create": "إنشاء",
  "common.refresh": "تحديث",
  "common.save": "حفظ",
  "common.cancel": "إلغاء",
  "common.empty.title": "لا توجد سجلات بعد",
  "common.empty.desc": "ستظهر السجلات من واجهة نقاط البيع فور إنشائها أو مزامنتها.",
  "common.apiOrigin": "نقطة اتصال API",
});


function buildResourceColumnEntries(namespace: "pos" | "integrations"): Record<string, string> {
  const out: Record<string, string> = {};
  for (const res of POS_RESOURCES) {
    const [ns, name] = res.resourceKey.split(".");
    if (ns !== namespace || !name) continue;
    for (const col of res.columns) {
      out[`resources.${name}.columns.${col.key}`] = col.label;
    }
  }
  return out;
}

const EN_POS = nest({
  ...buildResourceColumnEntries("pos"),
  "resources.store.title": "Stores",
  "resources.sale.title": "Sales",
  "resources.checkout.title": "Checkout Sessions",
  "resources.return.title": "Returns & Exchanges",
  "resources.receipt.title": "Receipts",
  "resources.shift.title": "Register Shifts",
  "resources.catalog.title": "Fashion Catalog",
  "resources.pricing.title": "Pricing & Price Books",
  "resources.inventory.title": "Inventory Levels",
  "resources.stocktake.title": "Stocktakes",
  "resources.transfer.title": "Store Transfers",
  "resources.customer.title": "Customers",
  "resources.loyalty.title": "Loyalty Accounts",
  "resources.promotion.title": "Promotions",
  "resources.supplier.title": "Suppliers",
  "resources.purchasing.title": "Purchase Orders",
  "resources.finance.title": "Finance Ledger",
  "resources.payment.title": "Payments",
  "resources.reconciliation.title": "Reconciliation",
  "resources.tax.title": "Tax Rates & Rules",
  "resources.reporting.title": "Reporting",
  "resources.compliance.title": "Fiscal Compliance",
  "resources.audit.title": "Audit Trail",
  "resources.staff.title": "Staff & Invitations",
  "resources.role.title": "Roles & Permissions",
  "resources.access.title": "Access Grants",
  "resources.identity.title": "Identity & Sessions",
  "resources.organization.title": "Organizations",
  "resources.device.title": "POS Devices & Tills",
  "resources.sync.title": "Offline Sync Queue",
});

const AR_POS = nest({
  ...buildResourceColumnEntries("pos"),
  "resources.store.title": "المتاجر",
  "resources.sale.title": "المبيعات",
  "resources.checkout.title": "جلسات الدفع",
  "resources.return.title": "المرتجعات والاستبدال",
  "resources.receipt.title": "الإيصالات",
  "resources.shift.title": "ورديات الصندوق",
  "resources.catalog.title": "كتالوج الأزياء",
  "resources.pricing.title": "التسعير وقوائم الأسعار",
  "resources.inventory.title": "أرصدة المخزون",
  "resources.stocktake.title": "عمليات الجرد",
  "resources.transfer.title": "تحويلات الفروع",
  "resources.customer.title": "العملاء",
  "resources.loyalty.title": "حسابات الولاء",
  "resources.promotion.title": "العروض الترويجية",
  "resources.supplier.title": "الموردون",
  "resources.purchasing.title": "أوامر الشراء",
  "resources.finance.title": "دفتر المالية",
  "resources.payment.title": "المدفوعات",
  "resources.reconciliation.title": "المطابقة اليومية",
  "resources.tax.title": "الضرائب والقواعد",
  "resources.reporting.title": "التقارير التحليلية",
  "resources.compliance.title": "الامتثال الضريبي",
  "resources.audit.title": "سجل التدقيق",
  "resources.staff.title": "الموظفون والدعوات",
  "resources.role.title": "الأدوار والصلاحيات",
  "resources.access.title": "منح الوصول",
  "resources.identity.title": "الهوية والجلسات",
  "resources.organization.title": "المنظمات",
  "resources.device.title": "أجهزة نقاط البيع",
  "resources.sync.title": "قائمة المزامنة",
});

const EN_INTEGRATIONS = nest({
  ...buildResourceColumnEntries("integrations"),
  "resources.delivery.title": "Webhook Deliveries",
  "resources.marketplace.title": "Marketplace Installations",
});

const AR_INTEGRATIONS = nest({
  ...buildResourceColumnEntries("integrations"),
  "resources.delivery.title": "تسليمات الويب هوك",
  "resources.marketplace.title": "تطبيقات السوق",
});

const EN_WIDGETS = nest({
  "widgets.stores.title": "Active Stores",
  "widgets.stores.current": "Active Stores",
  "widgets.shifts.title": "Open Shifts",
  "widgets.shifts.current": "Open Shifts",
  "widgets.sales.title": "Recent Sales",
  "widgets.sales.current": "Recent Sales",
  "widgets.low_stock.title": "Low Stock Alerts",
  "widgets.low_stock.current": "Low Stock Alerts",
});

const AR_WIDGETS = nest({
  "widgets.stores.title": "المتاجر النشطة",
  "widgets.stores.current": "المتاجر النشطة",
  "widgets.shifts.title": "الورديات المفتوحة",
  "widgets.shifts.current": "الورديات المفتوحة",
  "widgets.sales.title": "أحدث المبيعات",
  "widgets.sales.current": "أحدث المبيعات",
  "widgets.low_stock.title": "تنبيهات نقص المخزون",
  "widgets.low_stock.current": "تنبيهات نقص المخزون",
});

/** Merged per-locale `@stackra/i18n` `Messages` catalogues. */
export const DASHBOARD_MESSAGES: Readonly<Record<DashboardLocale, Messages>> = {
  en: {
    dashboard: EN_DASHBOARD,
    pos: EN_POS,
    integrations: EN_INTEGRATIONS,
    widgets: EN_WIDGETS,
    panel: panelEn,
    ui: uiEn,
  } as unknown as Messages,
  ar: {
    dashboard: AR_DASHBOARD,
    pos: AR_POS,
    integrations: AR_INTEGRATIONS,
    widgets: AR_WIDGETS,
    panel: panelAr,
    ui: uiAr,
  } as unknown as Messages,
};
