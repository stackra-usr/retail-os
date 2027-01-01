/**
 * Stackra file contract:
 * Purpose: Barcode & camera scan lookup screen with multi-branch size/color availability and @stackra/ui/native Barcode.
 * Boundary: 100% @stackra/ui/native UI + expo-camera on native.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useNavigation } from "@react-navigation/native";
import { Locale } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import {
  Alert,
  Barcode,
  Button,
  Card,
  Cluster,
  EmptyState,
  Heading,
  MoneyValue,
  PropertyList,
  Screen,
  SearchField,
  Separator,
  Stack,
  StatusBadge,
  Text,
} from "@stackra/ui/native";
import { useState } from "react";
import { Platform } from "react-native";

import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

interface ScanNav {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
}

export function Scan() {
  const navigation = useNavigation<ScanNav>();
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const { locale } = useLocale();
  const state = useStaffState();
  const isArabic = locale === Locale.Ar;

  const [code, setCode] = useState(state.catalog[0]?.barcode ?? "6221004820014");
  const [cameraOpen, setCameraOpen] = useState(false);

  const match = staffStore.findGarmentByCode(code);

  return (
    <Screen label={t("staff::scan.title")} className="p-4">
      <Stack gap="md">
        <Stack gap="xs">
          <Heading level={2}>{t("staff::scan.title")}</Heading>
          <Text tone="muted" type="caption">
            {t("staff::scan.subtitle")}
          </Text>
        </Stack>

        <Card className="p-4">
          <Stack gap="md">
            <Cluster justify="between" align="center">
              <Text type="body">{t("staff::scan.cameraReady")}</Text>
              <Button
                size="sm"
                variant={cameraOpen ? "secondary" : "primary"}
                startIcon="camera"
                onPress={() => setCameraOpen((v) => !v)}
              >
                {cameraOpen ? t("staff::scan.cameraStop") : t("staff::scan.cameraStart")}
              </Button>
            </Cluster>
            {cameraOpen && Platform.OS === "web" ? (
              <Alert tone="accent" title={t("staff::scan.cameraReady")} description={t("staff::scan.cameraWebNote")} />
            ) : null}
            <SearchField
              label={t("staff::scan.barcodeLabel")}
              placeholder={t("staff::scan.barcodePlaceholder")}
              value={code}
              onChange={setCode}
            />
            <Stack gap="xs">
              <Text type="caption" tone="muted">
                {t("staff::scan.sampleTags")}
              </Text>
              <Cluster gap="xs">
                {state.catalog.map((g) => (
                  <Button
                    key={g.sku} size="sm" shape="pill" variant={code === g.barcode || code === g.sku ? "primary" : "secondary"} onPress={() => setCode(g.barcode)}>
                    {g.sku}
                  </Button>
                ))}
              </Cluster>
            </Stack>
          </Stack>
        </Card>

        {match ? (
          <Card className="p-4">
            <Stack gap="md">
              <Cluster justify="between" align="center">
                <Stack gap="xs">
                  <Heading level={3}>{isArabic ? match.nameAr : match.name}</Heading>
                  <Text tone="muted" type="caption">
                    {match.sku} · {match.collection}
                  </Text>
                </Stack>
                <MoneyValue amount={match.priceEgp} currency="EGP" />
              </Cluster>

              <Barcode value={match.barcode} label={match.barcode} />

              <Separator />

              <Text type="body">
                {t("staff::stock.branchAvailability")}
              </Text>
              <PropertyList
                items={match.variants.map((v, i) => ({
                  id: `scan-${i}`,
                  label: `${v.branchName} · ${v.size} / ${v.color}`,
                  value: (
                    <StatusBadge
                      tone={v.onHand === 0 ? "danger" : v.onHand <= match.reorderAt ? "warning" : "success"}
                    >
                      {v.onHand === 0
                        ? t("staff::scan.out")
                        : v.onHand <= match.reorderAt
                          ? `${v.onHand} (${t("staff::scan.low")})`
                          : `${v.onHand} ${t("staff::scan.inStock")}`}
                    </StatusBadge>
                  ),
                }))}
              />

              <Cluster gap="sm">
                <Button
                  size="sm"
                  variant="primary"
                  startIcon="arrow-left-right"
                  onPress={() => navigation.navigate("StockTab", { screen: "Stock", params: { section: "transfers" } })}
                >
                  {t("staff::stock.requestTransfer")}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  startIcon="package-plus"
                  onPress={() => navigation.navigate("StockTab", { screen: "Receive" })}
                >
                  {t("staff::stock.receiveStock")}
                </Button>
              </Cluster>
            </Stack>
          </Card>
        ) : (
          <EmptyState reason="no-results" title={t("staff::scan.notFound")} />
        )}
      </Stack>
    </Screen>
  );
}
