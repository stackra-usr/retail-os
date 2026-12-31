/**
 * Stackra file contract:
 * Purpose: a HeroUI alert for panel errors and notices.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Alert } from "@heroui/react";

import type { PanelAlertProps } from "./panel-alert-props";

/** Status message shown above a panel's forms and tables. */
export function PanelAlert({ status, title, children }: PanelAlertProps) {
  return (
    <Alert status={status} role={status === "danger" ? "alert" : "status"}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{title}</Alert.Title>
        <Alert.Description>{children}</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}
