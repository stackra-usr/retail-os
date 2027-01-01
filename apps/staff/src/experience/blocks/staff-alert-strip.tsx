/**
 * Stackra file contract:
 * Purpose: Native renderer for StaffAlertStripBlock using @stackra/ui/native Alert.
 * Boundary: presentation and SDUI verb dispatch only.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0302.
 */
import type { BlockProps } from "@stackra/experience/native";
import { Alert, Button } from "@stackra/ui/native";

import type { StaffAlertStripBlock } from "./staff-alert-strip.block";

export function StaffAlertStrip({
  title,
  description,
  tone,
  actionLabel,
  actionRoute,
  onEvent,
}: BlockProps<typeof StaffAlertStripBlock>) {
  return (
    <Alert
      tone={tone}
      title={title}
      description={description}
      actions={
        <Button size="sm" variant="secondary" onPress={() => onEvent({ verb: "navigate", route: actionRoute })}>
          {actionLabel}
        </Button>
      }
    />
  );
}
