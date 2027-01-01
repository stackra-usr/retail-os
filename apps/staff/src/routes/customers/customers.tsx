/**
 * Stackra file contract:
 * Purpose: Client lookup and loyalty management screen (tiers, points earn/redeem).
 * Boundary: 100% @stackra/ui/native presentation and loyalty actions.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useTranslation } from "@stackra/i18n/react";
import {
  Avatar,
  Button,
  Card,
  Cluster,
  EmptyState,
  Heading,
  MoneyValue,
  ProgressBar,
  PropertyList,
  Screen,
  SearchField,
  Stack,
  StatusBadge,
  Text,
  toast,
} from "@stackra/ui/native";
import { useMemo, useState } from "react";

import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

const TIERS = ["ALL", "Atelier VIP", "Couture Gold", "Silk Member"] as const;

export function Customers() {
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const state = useStaffState();
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.clients.filter((c) => {
      const okTier = tier === "ALL" || c.tier === tier;
      const okQuery =
        !q || c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q) || c.tier.toLowerCase().includes(q);
      return okTier && okQuery;
    });
  }, [state.clients, query, tier]);

  return (
    <Screen label={t("staff::clients.title")} className="p-4">
      <Stack gap="md">
        <Heading level={2}>{t("staff::clients.title")}</Heading>
        <SearchField
          label={t("staff::clients.title")}
          placeholder={t("staff::clients.searchPlaceholder")}
          value={query}
          onChange={setQuery}
        />
        <Cluster gap="xs">
          {TIERS.map((tr) => (
            <Button key={tr} size="sm" shape="pill" variant={tier === tr ? "primary" : "secondary"} onPress={() => setTier(tr)}>
              {tr === "ALL" ? t("staff::clients.allTiers") : tr}
            </Button>
          ))}
        </Cluster>

        {filtered.length === 0 ? (
          <EmptyState reason="no-results" title={t("staff::clients.title")} />
        ) : (
          filtered.map((client) => {
            const pct = Math.min(100, Math.round((client.points / Math.max(1, client.nextTierPoints)) * 100));
            return (
              <Card key={client.id} className="p-4">
                <Stack gap="sm">
                  <Cluster justify="between" align="center">
                    <Cluster gap="sm" align="center">
                      <Avatar name={client.name} size="md" />
                      <Stack gap="xs">
                        <Text type="body">{client.name}</Text>
                        <Text tone="muted" type="caption">
                          {`${client.phone} · Size ${client.preferredSize}`}
                        </Text>
                      </Stack>
                    </Cluster>
                    <StatusBadge tone={client.tier === "Atelier VIP" ? "accent" : "success"}>
                      {client.tier}
                    </StatusBadge>
                  </Cluster>

                  <PropertyList
                    items={[
                      { id: "pts", label: t("staff::clients.points"), value: `${client.points.toLocaleString()} pts` },
                      {
                        id: "spend",
                        label: t("staff::clients.lifetimeSpend"),
                        value: <MoneyValue amount={client.lifetimeSpendEgp} currency="EGP" />,
                      },
                      { id: "visit", label: t("staff::clients.lastVisit"), value: client.lastVisit },
                    ]}
                  />

                  <ProgressBar label={t("staff::clients.tierProgress")} value={pct} maxValue={100} />

                  <Cluster gap="sm">
                    <Button
                      size="sm"
                      variant="primary"
                      startIcon="sparkles"
                      onPress={() => {
                        void staffStore.adjustClientLoyalty(client.id, 50);
                        toast.success(`+50 pts → ${client.name}`);
                      }}
                    >
                      {t("staff::clients.earnPoints")}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      isDisabled={client.points < 100}
                      onPress={() => {
                        void staffStore.adjustClientLoyalty(client.id, -100);
                        toast.info(`-100 pts → ${client.name}`);
                      }}
                    >
                      {t("staff::clients.redeemPoints")}
                    </Button>
                  </Cluster>
                </Stack>
              </Card>
            );
          })
        )}
      </Stack>
    </Screen>
  );
}
