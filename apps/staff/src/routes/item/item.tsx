/**
 * Stackra file contract:
 * Purpose: Garment SKU detail screen with @stackra/ui/native Barcode and cross-branch availability.
 * Boundary: 100% @stackra/ui/native presentation.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useRoute } from "@react-navigation/native";
import { Locale } from "@stackra/i18n";
import { useLocale } from "@stackra/i18n/react";
import {
  Barcode,
  Card,
  Cluster,
  EmptyState,
  Heading,
  MoneyValue,
  PropertyList,
  Screen,
  Stack,
  StatusBadge,
  Text,
} from "@stackra/ui/native";

import { useStaffState } from "#src/hooks/use-staff-state";

interface ItemRoute {
  key: string;
  name: string;
  params?: { id?: string; storeId?: string };
}

export function Item() {
  const route = useRoute<ItemRoute>();
  const { locale } = useLocale();
  const state = useStaffState();
  const sku = route.params?.id as string | undefined;
  const garment = state.catalog.find((g) => g.sku === sku) ?? state.catalog[0];

  if (!garment) {
    return (
      <Screen label="Garment Detail" className="p-4">
        <EmptyState reason="no-data" title="Garment not found" />
      </Screen>
    );
  }

  return (
    <Screen label={garment.sku} className="p-4">
      <Stack gap="md">
        <Card className="p-4">
          <Stack gap="md">
            <Cluster justify="between" align="center">
              <Stack gap="xs">
                <Heading level={2}>{locale === Locale.Ar ? garment.nameAr : garment.name}</Heading>
                <Text tone="muted">{garment.sku} · {garment.collection}</Text>
              </Stack>
              <MoneyValue amount={garment.priceEgp} currency="EGP" />
            </Cluster>
            <Barcode value={garment.barcode} label={garment.barcode} />
            <PropertyList
              items={garment.variants.map((v, i) => ({
                id: `item-${i}`,
                label: `${v.branchName} · ${v.size} / ${v.color}`,
                value: (
                  <StatusBadge tone={v.onHand <= garment.reorderAt ? "warning" : "success"}>
                    {`${v.onHand} pcs`}
                  </StatusBadge>
                ),
              }))}
            />
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
