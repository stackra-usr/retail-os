/**
 * Stackra file contract:
 * Purpose: Floor Home screen rendered via @stackra/experience DocumentRenderer (SDUI) plus shift clock in/out and boutique switcher.
 * Boundary: presentation, SDUI verb handling and store actions.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0294; ADR 0302.
 */
import { useNavigation } from "@react-navigation/native";
import { DocumentRenderer } from "@stackra/experience/native";
import { Locale } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import {
  Button,
  Card,
  Cluster,
  Heading,
  NumberField,
  PropertyList,
  Screen,
  Section,
  Stack,
  StatusBadge,
  Text,
  toast,
} from "@stackra/ui/native";
import { useCallback, useEffect, useMemo, useState } from "react";

import { buildFloorHomeDocument } from "#src/experience/floor-home.document";
import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

interface TabNav {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
}

export function Home() {
  const navigation = useNavigation<TabNav>();
  const { t: rawT } = useTranslation();
  const t = useCallback((k: string) => rawT(k as never), [rawT]);
  const { locale } = useLocale();
  const state = useStaffState();
  const isArabic = locale === Locale.Ar;
  const [floatEgp, setFloatEgp] = useState<number>(2500);

  useEffect(() => {
    void staffStore.syncWithGateway();
  }, []);

  const floorDocument = useMemo(
    () => buildFloorHomeDocument(state, t, isArabic),
    [state, t, isArabic],
  );

  function handleNavigate(route: string) {
    if (route === "ScanTab") {
      navigation.navigate("ScanTab");
    } else if (route === "SalesTab") {
      navigation.navigate("SalesTab");
    } else if (route === "ClientsTab") {
      navigation.navigate("CustomersTab");
    } else if (route.startsWith("StockTab")) {
      const section = route.split(":")[1];
      navigation.navigate("StockTab", { screen: "Stock", params: { section } });
    }
  }

  return (
    <Screen label={t("staff::floor.title")} className="p-4">
      <Stack gap="lg">
        {/* Server-Driven UI L2 Document rendered by @stackra/experience/native */}
        <Stack gap="md">
          <DocumentRenderer document={floorDocument} onNavigate={handleNavigate} />
        </Stack>

        {/* My Shift & Clock In/Out */}
        <Section title={t("staff::floor.shiftSection")}>
          <Card className="p-4">
            <Stack gap="md">
              <Cluster justify="between" align="center">
                <Heading level={3}>{state.session.staffName}</Heading>
                <StatusBadge tone={state.activeShift ? "success" : "warning"}>
                  {state.activeShift ? t("staff::floor.shiftOpen") : t("staff::floor.shiftClosed")}
                </StatusBadge>
              </Cluster>

              {state.activeShift ? (
                <>
                  <PropertyList
                    items={[
                      { id: "id", label: "Shift ID", value: state.activeShift.id },
                      { id: "opened", label: "Clocked In", value: state.activeShift.openedAt },
                      { id: "float", label: t("staff::floor.floatLabel"), value: `EGP ${state.activeShift.openingFloatEgp.toLocaleString()}` },
                    ]}
                  />
                  <Button
                    variant="secondary"
                    startIcon="log-out"
                    isFullWidth
                    onPress={() => {
                      void staffStore.clockOutShift();
                      toast.info(t("staff::floor.shiftClosed"));
                    }}
                  >
                    {t("staff::floor.clockOut")}
                  </Button>
                </>
              ) : (
                <>
                  <NumberField
                    label={t("staff::floor.floatLabel")}
                    value={floatEgp}
                    onChange={(v) => setFloatEgp(v ?? 0)}
                    minValue={0}
                  />
                  <Button
                    variant="primary"
                    startIcon="clock"
                    isFullWidth
                    onPress={() => {
                      void staffStore.clockInShift(floatEgp);
                      toast.success(t("staff::floor.shiftOpen"));
                    }}
                  >
                    {t("staff::floor.clockIn")}
                  </Button>
                </>
              )}
            </Stack>
          </Card>
        </Section>

        {/* Boutique Switcher */}
        <Section title={t("staff::floor.boutiques")}>
          <Stack gap="sm">
            {state.branches.map((branch) => {
              const isActive = branch.id === state.activeBranchId;
              return (
                <Card key={branch.id} className="p-3">
                  <Cluster justify="between" align="center">
                    <Stack gap="xs">
                      <Text type="body">{isArabic ? branch.nameAr : branch.name}</Text>
                      <Text tone="muted" type="caption">
                        {branch.city}
                      </Text>
                    </Stack>
                    {isActive ? (
                      <StatusBadge tone="accent">{t("staff::floor.activeBranch")}</StatusBadge>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onPress={() => {
                          void staffStore.selectActiveBranch(branch.id);
                          toast.info(isArabic ? branch.nameAr : branch.name);
                        }}
                      >
                        {t("staff::floor.switchBranch")}
                      </Button>
                    )}
                  </Cluster>
                </Card>
              );
            })}
          </Stack>
        </Section>
      </Stack>
    </Screen>
  );
}
