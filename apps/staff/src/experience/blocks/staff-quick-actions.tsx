/**
 * Stackra file contract:
 * Purpose: Native renderer for StaffQuickActionsBlock using @stackra/ui/native Cluster and Button.
 * Boundary: presentation and SDUI verb dispatch only.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0302.
 */
import type { BlockProps } from "@stackra/experience/native";
import { Button, Cluster } from "@stackra/ui/native";

import type { StaffQuickActionsBlock } from "./staff-quick-actions.block";

export function StaffQuickActions({
  scanLabel,
  transferLabel,
  countLabel,
  clientLabel,
  onEvent,
}: BlockProps<typeof StaffQuickActionsBlock>) {
  return (
    <Cluster gap="sm">
      <Button
        size="sm"
        variant="secondary"
        startIcon="barcode"
        onPress={() => onEvent({ verb: "navigate", route: "ScanTab" })}
      >
        {scanLabel}
      </Button>
      <Button
        size="sm"
        variant="secondary"
        startIcon="arrow-left-right"
        onPress={() => onEvent({ verb: "navigate", route: "StockTab:transfers" })}
      >
        {transferLabel}
      </Button>
      <Button
        size="sm"
        variant="secondary"
        startIcon="clipboard-check"
        onPress={() => onEvent({ verb: "navigate", route: "StockTab:stocktake" })}
      >
        {countLabel}
      </Button>
      <Button
        size="sm"
        variant="secondary"
        startIcon="users"
        onPress={() => onEvent({ verb: "navigate", route: "ClientsTab" })}
      >
        {clientLabel}
      </Button>
    </Cluster>
  );
}
