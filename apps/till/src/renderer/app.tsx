/**
 * Stackra file contract:
 * Purpose: root React application for the Organza Till, built 100% on @stackra/ui/react, @stackra/panel/react
 *          (PanelShell, ActionButton), @stackra/experience/react (DocumentRenderer SDUI), @stackra/i18n/react
 *          (EN LTR + AR RTL), @stackra/icons/react and @stackra/peripherals + @stackra/devices bridges.
 * Boundary: browser only; never touches Node or hardware directly.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0164; ADR 0165; ADR 0253; ADR 0305 (rule 10)
 */
import type { Container } from "@stackra/container";
import { ContainerProvider } from "@stackra/container/react";
import { ApiArea } from "@stackra/contracts";
import { Renderer } from "@stackra/experience/contracts";
import { DocumentRenderer, ReactRendererDriver } from "@stackra/experience/react";
import { I18nConfig, Locale, NumberingSystem } from "@stackra/i18n";
import { I18nProvider, useLocale, useMoney } from "@stackra/i18n/react";
import { IconRegistryProvider } from "@stackra/icons/react";
import type { PanelRef } from "@stackra/panel";
import { ActionButton, PanelShell } from "@stackra/panel/react";
import {
  Badge,
  Bidi,
  Button,
  Card,
  Chip,
  Cluster,
  DesignSystemProvider,
  EmptyState,
  Grid,
  Heading,
  Icon,
  Kbd,
  KioskSurface,
  Modal,
  PropertyList,
  SearchField,
  Separator,
  Stack,
  StatusBadge,
  Surface,
  Tabs,
  Text,
  TextField,
  ToastProvider,
  toast,
} from "@stackra/ui/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";

import { tillFormatters } from "#src/hardware/till-formatters";
import { posClient } from "#src/renderer/api/pos-client";
import organzaArDark from "#src/renderer/assets/brand/organza-horizontal-ar-dark.svg";
import organzaArLight from "#src/renderer/assets/brand/organza-horizontal-ar-light.svg";
import organzaEnDark from "#src/renderer/assets/brand/organza-horizontal-en-dark.svg";
import organzaEnLight from "#src/renderer/assets/brand/organza-horizontal-en-light.svg";
import { HardwareDevicesView } from "#src/renderer/components/hardware-devices-view";
import { OrdersReturnsView } from "#src/renderer/components/orders-returns-view";
import { PaymentModal } from "#src/renderer/components/payment-modal";
import { PinLoginScreen } from "#src/renderer/components/pin-login-screen";
import { ShiftView } from "#src/renderer/components/shift-view";
import { VariantPickerModal } from "#src/renderer/components/variant-picker-modal";
import { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import { TILL_ICON_REGISTRY } from "#src/renderer/icons/till-icon-registry";
import { TillPanel } from "#src/renderer/panel/till.panel";
import { tillSdui } from "#src/renderer/sdui/till-blocks";
import { tillState } from "#src/renderer/types/till-state";

type GarmentProduct = (typeof tillCatalog.products)[number];
type GarmentVariant = GarmentProduct["variants"][number];
type PromoRule = (typeof tillCatalog.promoRules)[number];
type StaffMember = (typeof tillCatalog.staffRoster)[number];

const TILL_PANEL_REF: PanelRef = {
  key: "till",
  path: TillPanel ? "/" : "/",
  area: ApiArea.App,
} as PanelRef;

tillSdui.ensureRegistered();

function createTillContainer(): Container {
  const renderer = new ReactRendererDriver();
  const i18nConfig = {
    defaultLocale: Locale.En,
    locales: [Locale.En, Locale.Ar],
    rtl: [Locale.Ar],
    supported: [Locale.En, Locale.Ar],
    fallback: Locale.En,
    numerals: NumberingSystem.Latn,
    scopeChoosesNumerals: false,
    cookieName: "organza_locale",
    formats: {
      [Locale.En]: {},
      [Locale.Ar]: {},
    },
  };
  return {
    has(token: unknown) {
      return token === Renderer || token === I18nConfig;
    },
    get(token: unknown) {
      if (token === Renderer) return renderer;
      if (token === I18nConfig) return i18nConfig;
      throw new Error(`Unbound token in till container: ${String(token)}`);
    },
  } as unknown as Container;
}

interface TillAppProps {
  readonly checkoutSession?: import("#src/renderer/api/cash-sale").CheckoutSession | undefined;
  readonly initialCashier?: StaffMember | null;
  readonly initialTab?: (typeof tillState._types)["TillTab"];
  readonly initialLocale?: Locale;
}

function TillWorkspace({
  dark,
  onToggleDark,
  checkoutSession,
  initialCashier = null,
  initialTab = "register",
}: {
  readonly dark: boolean;
  readonly onToggleDark: () => void;
  readonly checkoutSession?: import("#src/renderer/api/cash-sale").CheckoutSession | undefined;
  readonly initialCashier?: StaffMember | null;
  readonly initialTab?: (typeof tillState._types)["TillTab"];
}): ReactElement {
  const { locale, setLocale } = useLocale();
  const money = useMoney();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const [cashier, setCashier] = useState<StaffMember | null>(initialCashier);
  const [activeTab, setActiveTab] = useState<(typeof tillState._types)["TillTab"]>(initialTab);
  const [category, setCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoRule | null>(null);
  const [cart, setCart] = useState<(typeof tillState._types)["CartLine"][]>([]);
  const [parkedSales, setParkedSales] = useState<(typeof tillState._types)["ParkedSale"][]>([]);
  const [completedSales, setCompletedSales] = useState<
    (typeof tillState._types)["CompletedSale"][]
  >([]);
  const [offlineMode, setOfflineMode] = useState(false);
  const [pickerProduct, setPickerProduct] = useState<GarmentProduct | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const lineSeq = useRef(1);

  const [shift, setShift] = useState<(typeof tillState._types)["ShiftState"] | null>(() => ({
    id: checkoutSession?.shiftId ?? "SHF-001",
    openedAt: "2027-01-01T04:00:00.000Z",
    openedBy: initialCashier ?? tillCatalog.staffRoster[0],
    openingFloatMinor: 100_000,
    cashSalesMinor: 0,
    cardSalesMinor: 0,
    cashDropsMinor: 0,
    refundsMinor: 0,
    transactionCount: 0,
  }));

  const searchRef = useRef<HTMLInputElement | null>(null);
  const totals = useMemo(
    () => tillState.computeCartTotals(cart, appliedPromo),
    [cart, appliedPromo],
  );
  const sduiDoc = useMemo(() => tillSdui.buildDocument(lang), [lang]);

  useEffect(() => {
    if (!cashier) return;
    void posClient.invokeBridge("peripherals.display.show", {
      lines: cart.map((l) => ({
        label: `${l.quantity}x ${lang === "ar" ? l.product.nameAr : l.product.nameEn} (${l.variant.size})`,
        amount: money(l.product.priceMinor * l.quantity, "SAR"),
      })),
      total: cart.length > 0 ? money(totals.totalMinor, "SAR") : null,
      message:
        cart.length > 0 ? null : lang === "ar" ? "مرحباً بكم في أورجانزا" : "Welcome to Organza",
    });
  }, [cart, totals.totalMinor, cashier, lang, money]);

  const addVariantToCart = useCallback((product: GarmentProduct, variant: GarmentVariant) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.variant.sku === variant.sku);
      if (existing) {
        return prev.map((l) =>
          l.variant.sku === variant.sku ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      const nextId = `${variant.sku}-${lineSeq.current++}`;
      return [...prev, { id: nextId, product, variant, quantity: 1, lineDiscountMinor: 0 }];
    });
  }, []);

  const handleBarcodeCode = useCallback(
    (raw: string) => {
      const parsed = tillFormatters.decodeTillBarcode(raw);
      const match =
        tillCatalog.findVariantByCode(parsed.skuOrGtin) ?? tillCatalog.findVariantByCode(raw);
      if (match) {
        addVariantToCart(match.product, match.variant);
        toast.success(
          lang === "ar"
            ? `تمت إضافة ${match.product.nameAr} (${match.variant.size})`
            : `Added ${match.product.nameEn} (${match.variant.size})`,
        );
      } else {
        toast.warning(
          lang === "ar" ? `لم يتم العثور على الباركود: ${raw}` : `Unknown barcode: ${raw}`,
        );
      }
    },
    [addVariantToCart, lang],
  );

  useEffect(() => {
    return posClient.subscribeBarcodeScans((code) => {
      if (cashier) handleBarcodeCode(code);
    });
  }, [cashier, handleBarcodeCode]);

  const applyPromoCode = useCallback(
    (code: string) => {
      const found = tillCatalog.promoRules.find(
        (r) => r.code.toLowerCase() === code.trim().toLowerCase(),
      );
      if (found) {
        setAppliedPromo(found);
        setPromoCodeInput(found.code);
        toast.success(lang === "ar" ? found.labelAr : found.labelEn);
      } else {
        toast.warning(lang === "ar" ? "رمز الخصم غير صالح" : "Unknown promo code");
      }
    },
    [lang],
  );

  const handleParkSale = useCallback(() => {
    if (cart.length === 0) return;
    const parked: (typeof tillState._types)["ParkedSale"] = {
      id: `PRK-${lineSeq.current++}`,
      label: `Basket #${parkedSales.length + 1}`,
      parkedAt: new Date().toISOString(),
      lines: cart,
      promo: appliedPromo,
    };
    setParkedSales((prev) => [parked, ...prev]);
    setCart([]);
    setAppliedPromo(null);
    setPromoCodeInput("");
    toast.success(lang === "ar" ? "تم تعليق البيع" : "Sale parked");
  }, [cart, appliedPromo, parkedSales.length, lang]);

  useEffect(() => {
    if (!cashier) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "F2") {
        e.preventDefault();
        setActiveTab("register");
        searchRef.current?.focus();
      } else if (e.key === "F5") {
        e.preventDefault();
        handleParkSale();
      } else if (e.key === "F8") {
        e.preventDefault();
        void posClient.invokeBridge("peripherals.drawer.open").then(() => {
          toast.success(lang === "ar" ? "تم فتح درج النقد" : "Cash drawer opened");
        });
      } else if (e.key === "F9" && cart.length > 0) {
        e.preventDefault();
        setPaymentOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cashier, cart.length, handleParkSale, lang]);

  if (!cashier) {
    return (
      <PinLoginScreen
        dark={dark}
        onToggleDark={onToggleDark}
        onUnlock={(staff) => {
          setCashier(staff);
          toast.success(lang === "ar" ? `مرحباً ${staff.nameAr}` : `Signed in as ${staff.nameEn}`);
        }}
      />
    );
  }

  const logoSrc =
    lang === "ar" ? (dark ? organzaArDark : organzaArLight) : dark ? organzaEnDark : organzaEnLight;

  const filteredProducts = tillCatalog.products.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.nameEn.toLowerCase().includes(q) ||
      p.nameAr.includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q) || v.barcode.includes(q))
    );
  });

  const navLabels: Record<(typeof tillState._types)["TillTab"], string> = {
    register: m.nav.register,
    orders: m.nav.orders,
    shift: m.nav.shift,
    hardware: m.nav.hardware,
  };

  return (
    <Bidi dir={lang === "ar" ? "rtl" : "ltr"}>
      <KioskSurface idleTimeoutMs={900_000} onIdle={() => setCashier(null)}>
        <Surface className="min-h-screen w-full bg-background flex flex-col">
          <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-surface border-b border-default">
            <Cluster gap="md" align="center">
              <img src={logoSrc} alt={m.brand.name} className="h-7 w-auto" />
              <Cluster gap="xs">
                {(["register", "orders", "shift", "hardware"] as const).map((tabKey) => (
                  <Button
                    key={tabKey}
                    size="sm"
                    variant={activeTab === tabKey ? "primary" : "ghost"}
                    onPress={() => setActiveTab(tabKey)}
                  >
                    {navLabels[tabKey]}
                    {tabKey === "orders" && parkedSales.length > 0 && (
                      <Badge tone="accent" variant="soft">
                        {parkedSales.length}
                      </Badge>
                    )}
                  </Button>
                ))}
              </Cluster>
            </Cluster>

            <Cluster gap="xs" align="center">
              <Button size="sm" variant="secondary" onPress={() => setPaletteOpen(true)}>
                <Icon name="search" size="sm" />
                {m.nav.paletteHint}
                <Kbd>{"Ctrl+K"}</Kbd>
              </Button>
              <StatusBadge tone={offlineMode ? "warning" : "success"}>
                {offlineMode ? m.hardware.offlineMode : m.hardware.onlineMode}
              </StatusBadge>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => void setLocale((lang === "en" ? "ar" : "en") as never)}
              >
                <Icon name="languages" size="sm" />
                {lang === "en" ? "العربية" : "English"}
              </Button>
              <Button aria-label="Toggle theme" variant="ghost" size="sm" onPress={onToggleDark}>
                <Icon name={dark ? "sun" : "moon"} size="sm" />
              </Button>
              <Button size="sm" variant="ghost" onPress={() => setCashier(null)}>
                <Icon name="lock" size="sm" />
                {lang === "ar" ? cashier.nameAr : cashier.nameEn}
              </Button>
            </Cluster>
          </header>

          <main className="flex-1 overflow-auto">
            {activeTab === "register" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 h-full">
                <div className="lg:col-span-8 flex flex-col gap-4">
                  <DocumentRenderer
                    document={sduiDoc}
                    onAction={(event) => {
                      if (event.key === "apply_promo") {
                        const code = (event.input as { code?: string } | undefined)?.code;
                        if (code) applyPromoCode(code);
                      }
                    }}
                  />

                  <Cluster gap="sm" align="center">
                    <div className="flex-1">
                      <SearchField
                        aria-label={m.nav.searchPlaceholder}
                        placeholder={m.nav.searchPlaceholder}
                        value={searchQuery}
                        onChange={setSearchQuery}
                        onSubmit={(val) => {
                          const match = tillCatalog.findVariantByCode(val);
                          if (match) {
                            addVariantToCart(match.product, match.variant);
                            setSearchQuery("");
                            toast.success(`Scanned ${match.variant.sku}`);
                          }
                        }}
                      />
                    </div>
                    <Button
                      variant="secondary"
                      onPress={() => {
                        const sample = tillCatalog.products[0].variants[1];
                        if (!sample) return;
                        void posClient.invokeBridge("peripherals.scanner.simulate", {
                          code: sample.barcode,
                        });
                        handleBarcodeCode(sample.barcode);
                      }}
                    >
                      <Icon name="scan-barcode" size="sm" />
                      {lang === "ar" ? "مسح سريع" : "Scan Sample"}
                    </Button>
                  </Cluster>

                  <Tabs
                    selectedKeys={[category]}
                    onSelectionChange={(keys) => setCategory(keys[0] ?? "all")}
                    items={[
                      { id: "all", label: lang === "ar" ? "الكل" : "All Pieces", content: null },
                      { id: "couture", label: lang === "ar" ? "كوتور" : "Couture", content: null },
                      {
                        id: "outerwear",
                        label: lang === "ar" ? "معاطف وبليزر" : "Tailoring",
                        content: null,
                      },
                      { id: "dresses", label: lang === "ar" ? "فساتين" : "Evening", content: null },
                      {
                        id: "accessories",
                        label: lang === "ar" ? "إكسسوارات" : "Accessories",
                        content: null,
                      },
                    ]}
                  />

                  <Grid columns={3} gap="sm">
                    {filteredProducts.map((product) => (
                      <Card
                        key={product.id}
                        className="border border-default hover:border-accent transition-colors"
                      >
                        <div className="p-4 flex flex-col justify-between h-full gap-3">
                          <Stack gap="xs">
                            <Cluster justify="between" align="center">
                              <span
                                className="inline-block w-3.5 h-3.5 border border-default"
                                style={{
                                  backgroundColor: product.variants[0]?.colorHex ?? "#6B1D35",
                                }}
                              />
                              <Chip size="sm" variant="soft">
                                {lang === "ar" ? product.collectionAr : product.collectionEn}
                              </Chip>
                            </Cluster>
                            <Heading level={4}>
                              {lang === "ar" ? product.nameAr : product.nameEn}
                            </Heading>
                            <Text tone="muted">
                              {product.variants.map((v) => v.size).join(" · ")}
                            </Text>
                          </Stack>
                          <Cluster justify="between" align="center">
                            <Text weight="semibold">{money(product.priceMinor, "SAR")}</Text>
                            <Button
                              size="sm"
                              variant="primary"
                              onPress={() => setPickerProduct(product)}
                            >
                              <Icon name="plus" size="sm" />
                              {lang === "ar" ? "إضافة" : "Add"}
                            </Button>
                          </Cluster>
                        </div>
                      </Card>
                    ))}
                  </Grid>
                </div>

                {/* Right: Active Basket & Tender Panel */}
                <div className="lg:col-span-4 flex flex-col bg-surface border border-default overflow-hidden">
                  <div className="p-4 border-b border-default flex items-center justify-between">
                    <Stack gap="xs">
                      <Heading level={3}>{m.cart.title}</Heading>
                      <Text tone="muted">
                        {cart.reduce((s, l) => s + l.quantity, 0)} {m.cart.itemsCount}
                      </Text>
                    </Stack>
                    <Cluster gap="xs">
                      <Button
                        size="sm"
                        variant="ghost"
                        isDisabled={cart.length === 0}
                        onPress={handleParkSale}
                      >
                        {m.cart.park}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        isDisabled={cart.length === 0}
                        onPress={() => {
                          setCart([]);
                          setAppliedPromo(null);
                          setPromoCodeInput("");
                        }}
                      >
                        {m.cart.clear}
                      </Button>
                    </Cluster>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                      <EmptyState title={m.cart.emptyTitle} description={m.cart.emptyDesc} />
                    ) : (
                      cart.map((line) => (
                        <Card key={line.id} className="border border-default">
                          <div className="p-3 space-y-2">
                            <Cluster justify="between" align="start">
                              <Stack gap="xs">
                                <Text weight="semibold">
                                  {lang === "ar" ? line.product.nameAr : line.product.nameEn}
                                </Text>
                                <Text tone="muted">
                                  {line.variant.size} ·{" "}
                                  {lang === "ar" ? line.variant.colorAr : line.variant.colorEn}
                                </Text>
                              </Stack>
                              <Text weight="semibold">
                                {money(
                                  line.product.priceMinor * line.quantity - line.lineDiscountMinor,
                                  "SAR",
                                )}
                              </Text>
                            </Cluster>
                            <Cluster justify="between" align="center">
                              <Cluster gap="xs" align="center">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onPress={() =>
                                    setCart((prev) =>
                                      prev
                                        .map((item) =>
                                          item.id === line.id
                                            ? { ...item, quantity: item.quantity - 1 }
                                            : item,
                                        )
                                        .filter((item) => item.quantity > 0),
                                    )
                                  }
                                >
                                  <Icon name="minus" size="sm" />
                                </Button>
                                <Text weight="semibold">{line.quantity}</Text>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onPress={() =>
                                    setCart((prev) =>
                                      prev.map((item) =>
                                        item.id === line.id
                                          ? { ...item, quantity: item.quantity + 1 }
                                          : item,
                                      ),
                                    )
                                  }
                                >
                                  <Icon name="plus" size="sm" />
                                </Button>
                              </Cluster>
                              <Button
                                size="sm"
                                variant="ghost"
                                onPress={() => {
                                  void posClient.invokeBridge(
                                    "peripherals.label.print",
                                    tillFormatters.buildGarmentHangTagLabel({
                                      sku: line.variant.sku,
                                      barcode: line.variant.barcode,
                                      name: line.product.nameEn,
                                      size: line.variant.size,
                                      color: line.variant.colorEn,
                                      priceFormatted: money(line.product.priceMinor, "SAR"),
                                    }),
                                  );
                                  toast.success(
                                    lang === "ar"
                                      ? "تمت طباعة بطاقة القطعة"
                                      : "Hang-tag printed (ZPL)",
                                  );
                                }}
                              >
                                <Icon name="tag" size="sm" />
                                {lang === "ar" ? "بطاقة" : "Tag"}
                              </Button>
                            </Cluster>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>

                  <div className="p-4 border-t border-default space-y-3 bg-surface-secondary">
                    <Cluster gap="xs" align="end">
                      <div className="flex-1">
                        <TextField
                          aria-label={m.cart.promoPlaceholder}
                          placeholder={m.cart.promoPlaceholder}
                          value={promoCodeInput}
                          onChange={setPromoCodeInput}
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onPress={() => applyPromoCode(promoCodeInput)}
                      >
                        {m.cart.applyPromo}
                      </Button>
                    </Cluster>

                    {appliedPromo && (
                      <Cluster justify="between" align="center">
                        <Badge tone="accent" variant="soft">
                          {`${appliedPromo.code} (-${appliedPromo.percentOff}%)`}
                        </Badge>
                        <Button size="sm" variant="ghost" onPress={() => setAppliedPromo(null)}>
                          <Icon name="x" size="sm" />
                        </Button>
                      </Cluster>
                    )}

                    <Separator />

                    <PropertyList
                      items={[
                        {
                          id: "subtotal",
                          label: m.cart.subtotal,
                          value: money(totals.subtotalMinor, "SAR"),
                        },
                        ...(totals.discountMinor > 0
                          ? [
                              {
                                id: "discount",
                                label: m.cart.discount,
                                value: `-${money(totals.discountMinor, "SAR")}`,
                              },
                            ]
                          : []),
                        { id: "vat", label: m.cart.vat, value: money(totals.vatMinor, "SAR") },
                        {
                          id: "total",
                          label: m.cart.total,
                          value: money(totals.totalMinor, "SAR"),
                        },
                      ]}
                    />

                    <div className="flex flex-col">
                      <ActionButton
                        variant="primary"
                        size="lg"
                        isDisabled={cart.length === 0}
                        onPress={() => setPaymentOpen(true)}
                      >
                        <Icon name="credit-card" size="sm" />
                        {`${m.cart.pay} · ${money(totals.totalMinor, "SAR")}`}
                      </ActionButton>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <OrdersReturnsView
                parkedSales={parkedSales}
                completedSales={completedSales}
                offlineMode={offlineMode}
                onRecallParked={(sale) => {
                  setCart([...sale.lines]);
                  setAppliedPromo(sale.promo);
                  setParkedSales((prev) => prev.filter((p) => p.id !== sale.id));
                  setActiveTab("register");
                }}
                onDiscardParked={(id) => {
                  setParkedSales((prev) => prev.filter((p) => p.id !== id));
                }}
                onRefundSale={(sale) => {
                  setCompletedSales((prev) =>
                    prev.map((s) => (s.id === sale.id ? { ...s, status: "refunded" } : s)),
                  );
                  setShift((prev) =>
                    prev ? { ...prev, refundsMinor: prev.refundsMinor + sale.totalMinor } : prev,
                  );
                  toast.success(lang === "ar" ? "تم تنفيذ الاسترجاع" : `Refunded ${sale.id}`);
                }}
                onExchangeSale={(sale) => {
                  setCompletedSales((prev) =>
                    prev.map((s) => (s.id === sale.id ? { ...s, status: "exchanged" } : s)),
                  );
                  setCart([...sale.lines]);
                  setActiveTab("register");
                }}
              />
            )}

            {activeTab === "shift" && (
              <ShiftView
                shift={shift}
                cashier={cashier}
                offlineMode={offlineMode}
                onOpenShift={(floatMinor) =>
                  setShift({
                    id: `SHF-${lineSeq.current++}`,
                    openedAt: new Date().toISOString(),
                    openedBy: cashier,
                    openingFloatMinor: floatMinor,
                    cashSalesMinor: 0,
                    cardSalesMinor: 0,
                    cashDropsMinor: 0,
                    refundsMinor: 0,
                    transactionCount: 0,
                  })
                }
                onCashDrop={(dropMinor) =>
                  setShift((prev) =>
                    prev ? { ...prev, cashDropsMinor: prev.cashDropsMinor + dropMinor } : prev,
                  )
                }
                onCloseShift={() => {
                  setShift(null);
                  toast.success(lang === "ar" ? "تم إغلاق الوردية" : "Shift closed");
                }}
              />
            )}

            {activeTab === "hardware" && (
              <HardwareDevicesView
                offlineMode={offlineMode}
                onToggleOffline={(next) => setOfflineMode(next)}
                onSimulatedScan={(code) => handleBarcodeCode(code)}
              />
            )}
          </main>

          <footer className="border-t border-default bg-surface px-4 py-1.5">
            <Cluster justify="between" align="center">
              <Text tone="muted">{`${m.brand.name} · ${TILL_PANEL_REF.key}`}</Text>
              <Text tone="muted">{"F2 Search · F5 Park · F8 Drawer · F9 Charge"}</Text>
            </Cluster>
          </footer>
        </Surface>
      </KioskSurface>

      <VariantPickerModal
        product={pickerProduct}
        onClose={() => setPickerProduct(null)}
        onAdd={(product, variant) => {
          addVariantToCart(product, variant);
          setPickerProduct(null);
        }}
      />

      {paymentOpen && (
        <PaymentModal
          session={
            checkoutSession &&
            checkoutSession.staffUserId === cashier.id &&
            shift?.id === checkoutSession.shiftId
              ? checkoutSession
              : undefined
          }
          cashier={cashier}
          lines={cart}
          promo={appliedPromo}
          offlineMode={offlineMode}
          onClose={() => setPaymentOpen(false)}
          onComplete={(sale) => {
            setCompletedSales((prev) => [sale, ...prev]);
            setShift((prev) =>
              prev
                ? {
                    ...prev,
                    cashSalesMinor: prev.cashSalesMinor + sale.cashTenderMinor - sale.changeMinor,
                    cardSalesMinor: prev.cardSalesMinor + sale.cardTenderMinor,
                    transactionCount: prev.transactionCount + 1,
                  }
                : prev,
            );
            setCart([]);
            setAppliedPromo(null);
            setPromoCodeInput("");
          }}
        />
      )}

      <Modal isOpen={paletteOpen} onOpenChange={setPaletteOpen} aria-label={m.nav.paletteHint}>
        <Stack gap="sm">
          <TextField
            aria-label={m.nav.searchPlaceholder}
            placeholder={m.nav.searchPlaceholder}
            value={paletteQuery}
            onChange={setPaletteQuery}
          />
          <Stack gap="xs">
            <Button
              variant="ghost"
              onPress={() => {
                setActiveTab("register");
                setPaletteOpen(false);
              }}
            >
              {m.nav.register}
            </Button>
            <Button
              variant="ghost"
              onPress={() => {
                setActiveTab("hardware");
                setPaletteOpen(false);
              }}
            >
              {m.nav.hardware}
            </Button>
            <Button
              variant="ghost"
              onPress={() => {
                void posClient.invokeBridge("peripherals.drawer.open");
                setPaletteOpen(false);
              }}
            >
              {lang === "ar" ? "فتح درج النقد" : "Open Cash Drawer (F8)"}
            </Button>
          </Stack>
        </Stack>
      </Modal>
    </Bidi>
  );
}

/** Root Organza Till application wired with Stackra DesignSystemProvider, I18nProvider, ContainerProvider (SDUI), IconRegistryProvider and PanelShell. */
export function App({
  checkoutSession,
  initialCashier = null,
  initialTab = "register",
  initialLocale = Locale.En,
}: TillAppProps): ReactElement {
  const [dark, setDark] = useState(false);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const container = useMemo(() => createTillContainer(), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <DesignSystemProvider>
      <ToastProvider dismissLabel="Dismiss" />
      <ContainerProvider container={container}>
        <I18nProvider
          locale={locale}
          messages={TILL_MESSAGES}
          setLocale={async (next) => {
            setLocale(next);
          }}
        >
          <IconRegistryProvider registry={TILL_ICON_REGISTRY}>
            <PanelShell panel={TILL_PANEL_REF}>
              <TillWorkspace
                dark={dark}
                onToggleDark={() => setDark((v) => !v)}
                checkoutSession={checkoutSession}
                initialCashier={initialCashier}
                initialTab={initialTab}
              />
            </PanelShell>
          </IconRegistryProvider>
        </I18nProvider>
      </ContainerProvider>
    </DesignSystemProvider>
  );
}
