/**
 * Stackra file contract:
 * Purpose: Staff profile, Arabic RTL language switcher, POS gateway config, and Stackra Panel/SDUI diagnostics.
 * Boundary: 100% @stackra/ui/native presentation.
 * Runtime: react-native
 * Governing contract: ADR 0080; ADR 0294; ADR 0302.
 */
import { Locale } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import {
  Button,
  Card,
  Heading,
  PropertyList,
  Screen,
  Section,
  SegmentedControl,
  Stack,
  StatusBadge,
  Text,
  TextField,
  toast,
} from "@stackra/ui/native";
import { useState } from "react";

import { apiOrigin } from "#src/functions/api-origin.function";
import { setApiOrigin } from "#src/functions/set-api-origin.function";
import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

export function Settings() {
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const { locale, setLocale } = useLocale();
  const state = useStaffState();
  const branch = staffStore.activeBranchOf(state);
  const [originDraft, setOriginDraft] = useState(apiOrigin());

  return (
    <Screen label={t("staff::settings.title")} className="p-4">
      <Stack gap="lg">
        <Heading level={2}>{t("staff::settings.title")}</Heading>

        <Section title={t("staff::settings.language")}>
          <Card className="p-4">
            <Stack gap="sm">
              <Text tone="muted" type="caption">
                {t("staff::settings.languageSub")}
              </Text>
              <SegmentedControl
                label={t("staff::settings.language")}
                isFullWidth
                selectedKey={locale}
                onSelectionChange={(next) => {
                  const chosen = next === Locale.Ar ? Locale.Ar : Locale.En;
                  void setLocale?.(chosen);
                  toast.info(chosen === Locale.Ar ? "العربية (RTL)" : "English (LTR)");
                }}
                items={[
                  { id: Locale.En, label: "English (LTR)" },
                  { id: Locale.Ar, label: "العربية (RTL)" },
                ]}
              />
            </Stack>
          </Card>
        </Section>

        <Section title={t("staff::settings.sessionTitle")}>
          <Card className="p-4">
            <Stack gap="md">
              <PropertyList
                items={[
                  { id: "staff", label: t("staff::auth.signedInAs"), value: `${state.session.staffName} (${state.session.role})` },
                  { id: "branch", label: t("staff::auth.branchLabel"), value: locale === Locale.Ar ? branch.nameAr : branch.name },
                  {
                    id: "shift",
                    label: t("staff::floor.shiftSection"),
                    value: (
                      <StatusBadge tone={state.activeShift ? "success" : "warning"}>
                        {state.activeShift ? t("staff::floor.shiftOpen") : t("staff::floor.shiftClosed")}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
              <Button variant="secondary" startIcon="lock" isFullWidth onPress={staffStore.lockSession}>
                {t("staff::auth.signOut")}
              </Button>
            </Stack>
          </Card>
        </Section>

        <Section title={t("staff::settings.gatewayTitle")}>
          <Card className="p-4">
            <Stack gap="sm">
              <TextField
                label={t("staff::settings.gatewayLabel")}
                value={originDraft}
                onChange={setOriginDraft}
              />
              <Button
                variant="primary"
                onPress={() => {
                  setApiOrigin(originDraft);
                  toast.success(t("staff::settings.saveGateway"));
                }}
              >
                {t("staff::settings.saveGateway")}
              </Button>
            </Stack>
          </Card>
        </Section>

        <Section title={t("staff::settings.panelTitle")}>
          <Card className="p-4">
            <PropertyList
              items={[
                { id: "panel", label: "Panel", value: "StaffPanel (ApiArea.App)" },
                { id: "ui", label: "Design System", value: "@stackra/ui/native + Organza tokens" },
                { id: "sdui", label: "SDUI Renderer", value: "@stackra/experience/native (5 blocks)" },
                {
                  id: "gw",
                  label: "Gateway Status",
                  value: (
                    <StatusBadge tone={state.gatewayLive ? "success" : "default"}>
                      {state.gatewayLive ? "Live" : "Preview Mode"}
                    </StatusBadge>
                  ),
                },
              ]}
            />
          </Card>
        </Section>
      </Stack>
    </Screen>
  );
}
