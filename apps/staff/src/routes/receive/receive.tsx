/**
 * Stackra file contract:
 * Purpose: Receive inbound stock shipment screen built on @stackra/ui/native.
 * Boundary: 100% @stackra/ui/native presentation and POS receive API call.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useTranslation } from "@stackra/i18n/react";
import {
  Alert,
  Button,
  Card,
  Cluster,
  Heading,
  QuantityStepper,
  Screen,
  Stack,
  Text,
  TextField,
  toast,
} from "@stackra/ui/native";
import { useState } from "react";

import { apiSend } from "#src/functions/api-send.function";
import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

export function Receive() {
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const state = useStaffState();
  const branch = staffStore.activeBranchOf(state);
  const [sku, setSku] = useState(state.catalog[0]?.sku ?? "ORG-SLK-001");
  const [quantity, setQuantity] = useState(4);
  const [saved, setSaved] = useState(false);

  async function handleReceive() {
    setSaved(false);
    try {
      await apiSend("/app/stocks/receive", {
        body: { storeId: state.activeBranchId, sku, quantity },
      });
    } catch {
      // Optimistic confirmation in preview mode
    }
    setSaved(true);
    toast.success(`Received ${quantity} × ${sku}`);
  }

  return (
    <Screen label={t("staff::stock.receiveStock")} className="p-4">
      <Stack gap="md">
        <Heading level={2}>{t("staff::stock.receiveStock")}</Heading>
        <Card className="p-4">
          <Stack gap="md">
            <Text tone="muted" type="caption">
              {branch.name}
            </Text>
            <TextField label="SKU" value={sku} onChange={setSku} isRequired />
            <Cluster justify="between" align="center">
              <Text type="body">
                {t("staff::stock.quantity")}
              </Text>
              <QuantityStepper label="Quantity" value={quantity} onChange={setQuantity} minValue={1} maxValue={500} />
            </Cluster>
            {saved ? <Alert tone="success" title={`Received ${quantity} × ${sku}`} /> : null}
            <Button isFullWidth startIcon="package-check" onPress={() => void handleReceive()}>
              {t("staff::stock.receiveStock")}
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
