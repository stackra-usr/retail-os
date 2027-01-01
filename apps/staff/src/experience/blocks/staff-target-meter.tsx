/**
 * Stackra file contract:
 * Purpose: Native renderer for StaffTargetMeterBlock using @stackra/ui/native ProgressBar and MoneyValue.
 * Boundary: presentation only.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0302.
 */
import type { BlockProps } from "@stackra/experience/native";
import { Card, Cluster, MoneyValue, PercentValue, ProgressBar, Stack, Text } from "@stackra/ui/native";

import type { StaffTargetMeterBlock } from "./staff-target-meter.block";

export function StaffTargetMeter({ title, actualEgp, targetEgp }: BlockProps<typeof StaffTargetMeterBlock>) {
  const ratio = targetEgp > 0 ? Math.min(1, actualEgp / targetEgp) : 0;
  const pct = Math.round(ratio * 100);
  return (
    <Card className="p-4">
      <Stack gap="sm">
        <Cluster justify="between" align="center">
          <Text type="body">{title}</Text>
          <PercentValue value={ratio} />
        </Cluster>
        <ProgressBar label={title} value={pct} maxValue={100} />
        <Cluster justify="between" align="center">
          <MoneyValue amount={actualEgp} currency="EGP" />
          <MoneyValue amount={targetEgp} currency="EGP" />
        </Cluster>
      </Stack>
    </Card>
  );
}
