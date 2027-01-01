/**
 * Stackra file contract:
 * Purpose: Stock & Inventory hub: multi-branch size/color availability, low-stock alerts, transfer requests, and stocktake counting.
 * Boundary: 100% @stackra/ui/native presentation and POS store actions.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useNavigation, useRoute } from "@react-navigation/native";
import { Locale } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import {
  Alert,
  Button,
  Card,
  Cluster,
  EmptyState,
  Heading,
  MoneyValue,
  ProgressBar,
  PropertyList,
  QuantityStepper,
  Screen,
  SearchField,
  SegmentedControl,
  Separator,
  Stack,
  StatusBadge,
  Text,
  toast,
} from "@stackra/ui/native";
import { useMemo, useState } from "react";

import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

interface StockNav {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
}
interface StockRoute {
  key: string;
  name: string;
  params?: { section?: string };
}

const SIZES = ["ALL", "S", "M", "L", "OS"] as const;

export function Stock() {
  const navigation = useNavigation<StockNav>();
  const route = useRoute<StockRoute>();
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const { locale } = useLocale();
  const state = useStaffState();
  const isArabic = locale === Locale.Ar;
  const activeBranch = staffStore.activeBranchOf(state);

  const [manualSection, setManualSection] = useState<string | null>(null);
  const section = manualSection ?? route.params?.section ?? "inventory";
  const setSection = (next: string) => setManualSection(next);
  const [query, setQuery] = useState("");
  const [sizeFilter, setSizeFilter] = useState<string>("ALL");

  // Transfer form state
  const [trfSku, setTrfSku] = useState<string>(state.catalog[0]?.sku ?? "ORG-SLK-001");
  const [trfFrom, setTrfFrom] = useState<string>(
    state.branches.find((b) => b.id !== state.activeBranchId)?.id ?? "br-newcairo",
  );
  const [trfQty, setTrfQty] = useState<number>(2);

  const lowStockItems = useMemo(() => staffStore.lowStockForBranch(state), [state]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.catalog.filter((g) => {
      const matchesText =
        !q ||
        g.sku.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        g.nameAr.includes(q) ||
        g.variants.some((v) => v.color.toLowerCase().includes(q) || v.size.toLowerCase().includes(q));
      const matchesSize = sizeFilter === "ALL" || g.variants.some((v) => v.size === sizeFilter);
      return matchesText && matchesSize;
    });
  }, [state.catalog, query, sizeFilter]);

  const countedMatch = state.stocktake.lines.filter((l) => l.counted === l.expected).length;
  const countProgress = Math.round((countedMatch / Math.max(1, state.stocktake.lines.length)) * 100);

  async function handleTransferSubmit() {
    const res = await staffStore.createTransferRequest({
      sku: trfSku,
      fromBranchId: trfFrom,
      toBranchId: state.activeBranchId,
      quantity: trfQty,
    });
    if (res.ok) toast.success(t("staff::stock.transferSubmitted"));
  }

  return (
    <Screen label={t("staff::stock.title")} className="p-4">
      <Stack gap="md">
        <Cluster justify="between" align="center">
          <Heading level={2}>{t("staff::stock.title")}</Heading>
          <Button
            size="sm"
            variant="secondary"
            startIcon="package-plus"
            onPress={() => navigation.navigate("Receive")}
          >
            {t("staff::stock.receiveStock")}
          </Button>
        </Cluster>

        <SegmentedControl
          label={t("staff::stock.title")}
          isFullWidth
          selectedKey={section}
          onSelectionChange={setSection}
          items={[
            { id: "inventory", label: t("staff::stock.segInventory") },
            { id: "alerts", label: `${t("staff::stock.segAlerts")} (${lowStockItems.length})` },
            { id: "transfers", label: t("staff::stock.segTransfers") },
            { id: "stocktake", label: t("staff::stock.segStocktake") },
          ]}
        />

        {section === "inventory" ? (
          <Stack gap="md">
            <SearchField
              label={t("staff::stock.segInventory")}
              placeholder={t("staff::stock.searchPlaceholder")}
              value={query}
              onChange={setQuery}
            />
            <Cluster gap="xs">
              {SIZES.map((sz) => (
                <Button
                  key={sz} size="sm" shape="pill" variant={sizeFilter === sz ? "primary" : "secondary"} onPress={() => setSizeFilter(sz)}>
                  {sz === "ALL" ? t("staff::stock.allSizes") : sz}
                </Button>
              ))}
            </Cluster>

            {filteredCatalog.length === 0 ? (
              <EmptyState reason="no-results" title={t("staff::scan.notFound")} />
            ) : (
              filteredCatalog.map((garment) => (
                <Card key={garment.sku} className="p-4">
                  <Stack gap="sm">
                    <Cluster justify="between" align="center">
                      <Stack gap="xs">
                        <Text type="body">{isArabic ? garment.nameAr : garment.name}</Text>
                        <Text tone="muted" type="caption">
                          {garment.sku} · {garment.collection}
                        </Text>
                      </Stack>
                      <MoneyValue amount={garment.priceEgp} currency="EGP" />
                    </Cluster>

                    <Separator />

                    <PropertyList
                      items={garment.variants.map((v, idx) => ({
                        id: `${garment.sku}-${idx}`,
                        label: `${v.branchName} · ${v.size} / ${v.color}`,
                        value: (
                          <StatusBadge
                            tone={v.onHand === 0 ? "danger" : v.onHand <= garment.reorderAt ? "warning" : "success"}
                          >
                            {`${v.onHand} pcs`}
                          </StatusBadge>
                        ),
                      }))}
                    />

                    <Cluster gap="sm">
                      <Button
                        size="sm"
                        variant="secondary"
                        onPress={() =>
                          navigation.navigate("Item", {
                            id: garment.sku,
                            storeId: state.activeBranchId,
                          })
                        }
                      >
                        {"Barcode & Details"}
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onPress={() => {
                          setTrfSku(garment.sku);
                          setSection("transfers");
                        }}
                      >
                        {t("staff::stock.requestTransfer")}
                      </Button>
                    </Cluster>
                  </Stack>
                </Card>
              ))
            )}
          </Stack>
        ) : null}

        {section === "alerts" ? (
          <Stack gap="md">
            <Alert
              tone="warning"
              title={`${lowStockItems.length} ${t("staff::stock.lowStockTitle")}`}
              description={isArabic ? activeBranch.nameAr : activeBranch.name}
            />
            {lowStockItems.map(({ garment, variant }) => (
              <Card key={`${garment.sku}-${variant.branchId}-${variant.size}-${variant.color}`} className="p-4">
                <Stack gap="sm">
                  <Cluster justify="between" align="center">
                    <Stack gap="xs">
                      <Text type="body">{isArabic ? garment.nameAr : garment.name}</Text>
                      <Text tone="muted" type="caption">
                        {garment.sku} · {variant.size} / {variant.color}
                      </Text>
                    </Stack>
                    <StatusBadge tone="danger">{`${variant.onHand} left`}</StatusBadge>
                  </Cluster>
                  <Button
                    size="sm"
                    variant="primary"
                    startIcon="arrow-left-right"
                    onPress={() => {
                      setTrfSku(garment.sku);
                      setSection("transfers");
                    }}
                  >
                    {t("staff::stock.requestTransfer")}
                  </Button>
                </Stack>
              </Card>
            ))}
          </Stack>
        ) : null}

        {section === "transfers" ? (
          <Stack gap="md">
            <Card className="p-4">
              <Stack gap="md">
                <Heading level={3}>{t("staff::stock.newTransferTitle")}</Heading>
                <Stack gap="xs">
                  <Text type="body">{"SKU"}</Text>
                  <Cluster gap="xs">
                    {state.catalog.map((g) => (
                      <Button
                        key={g.sku} size="sm" shape="pill" variant={trfSku === g.sku ? "primary" : "secondary"} onPress={() => setTrfSku(g.sku)}>
                        {g.sku}
                      </Button>
                    ))}
                  </Cluster>
                </Stack>
                <Stack gap="xs">
                  <Text type="body">
                    {t("staff::stock.fromBranch")}
                  </Text>
                  <Cluster gap="xs">
                    {state.branches
                      .filter((b) => b.id !== state.activeBranchId)
                      .map((b) => (
                        <Button
                          key={b.id} size="sm" shape="pill" variant={trfFrom === b.id ? "primary" : "secondary"} onPress={() => setTrfFrom(b.id)}>
                          {isArabic ? b.nameAr : b.name}
                        </Button>
                      ))}
                  </Cluster>
                </Stack>
                <Cluster justify="between" align="center">
                  <Text type="body">
                    {t("staff::stock.quantity")}
                  </Text>
                  <QuantityStepper label="Transfer quantity" value={trfQty} onChange={setTrfQty} minValue={1} maxValue={50} />
                </Cluster>
                <Button isFullWidth startIcon="send" onPress={() => void handleTransferSubmit()}>
                  {t("staff::stock.submitTransfer")}
                </Button>
              </Stack>
            </Card>

            {state.transfers.map((tr) => {
              const fromName = state.branches.find((b) => b.id === tr.fromBranchId)?.name ?? tr.fromBranchId;
              const toName = state.branches.find((b) => b.id === tr.toBranchId)?.name ?? tr.toBranchId;
              return (
                <Card key={tr.id} className="p-4">
                  <Stack gap="sm">
                    <Cluster justify="between" align="center">
                      <Text type="body">{tr.garmentName}</Text>
                      <StatusBadge tone={tr.status === "in_transit" ? "accent" : "warning"}>
                        {tr.status.replace("_", " ")}
                      </StatusBadge>
                    </Cluster>
                    <PropertyList
                      items={[
                        { id: "sku", label: "SKU", value: `${tr.sku} (${tr.size} / ${tr.color})` },
                        { id: "route", label: "Route", value: `${fromName} → ${toName}` },
                        { id: "qty", label: t("staff::stock.quantity"), value: `${tr.quantity} pcs` },
                        { id: "time", label: "Created", value: tr.createdAt },
                      ]}
                    />
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        ) : null}

        {section === "stocktake" ? (
          <Stack gap="md">
            <Card className="p-4">
              <Stack gap="sm">
                <Cluster justify="between" align="center">
                  <Heading level={3}>{t("staff::stock.stocktakeTitle")}</Heading>
                  <StatusBadge tone={state.stocktake.status === "posted" ? "success" : "accent"}>
                    {state.stocktake.status}
                  </StatusBadge>
                </Cluster>
                <Text tone="muted" type="caption">
                  {state.stocktake.id} · {state.stocktake.startedAt}
                </Text>
                <ProgressBar label={t("staff::stock.stocktakeTitle")} value={countProgress} maxValue={100} />
              </Stack>
            </Card>

            {state.stocktake.lines.map((line) => {
              const variance = line.counted - line.expected;
              return (
                <Card key={line.sku} className="p-4">
                  <Stack gap="sm">
                    <Cluster justify="between" align="center">
                      <Stack gap="xs">
                        <Text type="body">{line.garmentName}</Text>
                        <Text tone="muted" type="caption">
                          {line.sku} · {line.size} / {line.color} · {t("staff::stock.expected")}: {line.expected}
                        </Text>
                      </Stack>
                      <StatusBadge tone={variance === 0 ? "success" : "warning"}>
                        {variance === 0 ? "OK" : `${variance > 0 ? "+" : ""}${variance}`}
                      </StatusBadge>
                    </Cluster>
                    <Cluster justify="between" align="center">
                      <Text type="caption">{t("staff::stock.counted")}</Text>
                      <QuantityStepper
                        label={line.garmentName}
                        value={line.counted}
                        onChange={(v) => staffStore.updateStocktakeCount(line.sku, v)}
                        minValue={0}
                      />
                    </Cluster>
                  </Stack>
                </Card>
              );
            })}

            <Button
              isFullWidth
              variant="primary"
              startIcon="circle-check"
              isDisabled={state.stocktake.status === "posted"}
              onPress={() => {
                void staffStore.postActiveStocktake();
                toast.success(t("staff::stock.postStocktake"));
              }}
            >
              {t("staff::stock.postStocktake")}
            </Button>
          </Stack>
        ) : null}
      </Stack>
    </Screen>
  );
}
