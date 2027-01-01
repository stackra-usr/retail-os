/**
 * Stackra file contract:
 * Purpose: Native renderer for StaffKpiBandBlock using @stackra/ui/native KpiGroup and Kpi.
 * Boundary: presentation and SDUI verb dispatch only.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0302.
 */
import type { BlockProps } from "@stackra/experience/native";
import { Kpi, KpiGroup } from "@stackra/ui/native";

import type { StaffKpiBandBlock } from "./staff-kpi-band.block";

export function StaffKpiBand({
  label,
  netSalesLabel,
  netSalesValue,
  netSalesTrend,
  targetLabel,
  targetValue,
  lowStockLabel,
  lowStockCount,
  transfersLabel,
  transfersCount,
  onEvent,
}: BlockProps<typeof StaffKpiBandBlock>) {
  return (
    <KpiGroup label={label}>
      <Kpi
        label={netSalesLabel}
        value={netSalesValue}
        trend={netSalesTrend}
        icon="banknote"
        onPress={() => onEvent({ verb: "navigate", route: "SalesTab" })}
      />
      <Kpi
        label={targetLabel}
        value={targetValue}
        icon="target"
        onPress={() => onEvent({ verb: "navigate", route: "SalesTab" })}
      />
      <Kpi
        label={lowStockLabel}
        value={lowStockCount}
        icon="triangle-alert"
        onPress={() => onEvent({ verb: "navigate", route: "StockTab:alerts" })}
      />
      <Kpi
        label={transfersLabel}
        value={transfersCount}
        icon="arrow-left-right"
        onPress={() => onEvent({ verb: "navigate", route: "StockTab:transfers" })}
      />
    </KpiGroup>
  );
}
