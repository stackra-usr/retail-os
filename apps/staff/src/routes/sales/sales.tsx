/**
 * Stackra file contract:
 * Purpose: Sales targets, collection breakdown (BarList), and recent receipts.
 * Boundary: 100% @stackra/ui/native presentation.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useTranslation } from "@stackra/i18n/react";
import {
  BarList,
  Card,
  Cluster,
  Heading,
  Kpi,
  KpiGroup,
  MoneyValue,
  ProgressBar,
  PropertyList,
  Screen,
  Section,
  Stack,
  Text,
} from "@stackra/ui/native";
import { useMemo } from "react";

import { useStaffState } from "#src/hooks/use-staff-state";

export function Sales() {
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const state = useStaffState();

  const todayTotal = useMemo(() => state.sales.reduce((sum, s) => sum + s.totalEgp, 0), [state.sales]);
  const avgBasket = state.sales.length > 0 ? Math.round(todayTotal / state.sales.length) : 0;
  const dailyPct = Math.min(100, Math.round((todayTotal / Math.max(1, state.dailyTargetEgp)) * 100));
  const monthlyPct = Math.min(100, Math.round((state.monthlyActualEgp / Math.max(1, state.monthlyTargetEgp)) * 100));

  const byCollection = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of state.sales) {
      map.set(s.collection, (map.get(s.collection) ?? 0) + s.totalEgp);
    }
    return [...map.entries()].map(([name, value]) => ({ key: name, label: name, value }));
  }, [state.sales]);

  return (
    <Screen label={t("staff::sales.title")} className="p-4">
      <Stack gap="lg">
        <Heading level={2}>{t("staff::sales.title")}</Heading>

        <KpiGroup label={t("staff::sales.title")}>
          <Kpi label={t("staff::sales.personalSales")} value={`EGP ${todayTotal.toLocaleString()}`} trend={0.14} icon="banknote" />
          <Kpi label={t("staff::sales.avgBasket")} value={`EGP ${avgBasket.toLocaleString()}`} icon="shopping-bag" />
        </KpiGroup>

        <Card className="p-4">
          <Stack gap="md">
            <Stack gap="xs">
              <Cluster justify="between" align="center">
                <Text type="body">{t("staff::sales.dailyTarget")}</Text>
                <Text type="caption" tone="muted">
                  {dailyPct}%
                </Text>
              </Cluster>
              <ProgressBar label={t("staff::sales.dailyTarget")} value={dailyPct} maxValue={100} />
            </Stack>
            <Stack gap="xs">
              <Cluster justify="between" align="center">
                <Text type="body">{t("staff::sales.monthlyTarget")}</Text>
                <Text type="caption" tone="muted">
                  {monthlyPct}%
                </Text>
              </Cluster>
              <ProgressBar label={t("staff::sales.monthlyTarget")} value={monthlyPct} maxValue={100} />
            </Stack>
          </Stack>
        </Card>

        <Section title={t("staff::sales.byCategory")}>
          <Card className="p-4">
            <BarList label={t("staff::sales.byCategory")} items={byCollection} />
          </Card>
        </Section>

        <Section title={t("staff::sales.recentReceipts")}>
          <Stack gap="sm">
            {state.sales.map((sale) => (
              <Card key={sale.id} className="p-3">
                <PropertyList
                  items={[
                    { id: "rcp", label: sale.receiptNumber, value: <MoneyValue amount={sale.totalEgp} currency="EGP" /> },
                    { id: "meta", label: sale.collection, value: `${sale.itemsCount} pcs · ${sale.createdAt}` },
                  ]}
                />
              </Card>
            ))}
          </Stack>
        </Section>
      </Stack>
    </Screen>
  );
}
