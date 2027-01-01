/**
 * Stackra file contract:
 * Purpose: Staff Sign-In screen supporting 6-digit floor PIN and store invitation acceptance.
 * Boundary: presentation and auth actions via @stackra/ui/native.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Locale } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import {
  Alert,
  Button,
  Card,
  Cluster,
  Heading,
  OtpInput,
  Screen,
  SegmentedControl,
  Separator,
  Stack,
  Text,
  TextField,
  toast,
} from "@stackra/ui/native";
import { useState } from "react";

import { staffStore } from "#src/functions/staff-store";
import { useStaffState } from "#src/hooks/use-staff-state";

export function SignIn() {
  const { t: rawT } = useTranslation();
  const t = (k: string) => rawT(k as never);
  const { locale, setLocale } = useLocale();
  const state = useStaffState();
  const isArabic = locale === Locale.Ar;

  const [mode, setMode] = useState<string>("pin");
  const [pin, setPin] = useState("482910");
  const [branchId, setBranchId] = useState(state.activeBranchId);
  const [inviteCode, setInviteCode] = useState("ORG-INV-2027");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handlePinSubmit() {
    setBusy(true);
    setError(null);
    const res = await staffStore.signInWithPin(pin, branchId);
    setBusy(false);
    if (!res.ok) {
      setError(t("staff::auth.invalidPin"));
      return;
    }
    toast.success(t("staff::auth.signInPin"));
  }

  async function handleInviteSubmit() {
    setBusy(true);
    setError(null);
    const res = await staffStore.acceptInvitationSignIn(inviteCode, fullName, branchId);
    setBusy(false);
    if (!res.ok) {
      setError(t("staff::auth.invalidInvite"));
      return;
    }
    toast.success(t("staff::auth.acceptInvite"));
  }

  return (
    <Screen label={t("staff::auth.title")} className="p-4">
      <Stack gap="lg">
        <Cluster justify="between" align="center">
          <Stack gap="xs">
            <Heading level={1}>{t("staff::brandFull")}</Heading>
            <Text tone="muted">{t("staff::tagline")}</Text>
          </Stack>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => void setLocale?.(isArabic ? Locale.En : Locale.Ar)}
          >
            {isArabic ? "EN" : "العربية"}
          </Button>
        </Cluster>

        <Card className="p-4">
          <Stack gap="md">
            <Stack gap="xs">
              <Heading level={2}>{t("staff::auth.title")}</Heading>
              <Text tone="muted" type="caption">
                {t("staff::auth.subtitle")}
              </Text>
            </Stack>

            <SegmentedControl
              label={t("staff::auth.title")}
              isFullWidth
              selectedKey={mode}
              onSelectionChange={setMode}
              items={[
                { id: "pin", label: t("staff::auth.modePin") },
                { id: "invite", label: t("staff::auth.modeInvite") },
              ]}
            />

            <Stack gap="xs">
              <Text type="body">
                {t("staff::auth.branchLabel")}
              </Text>
              <Cluster gap="xs">
                {state.branches.map((b) => (
                  <Button
                    key={b.id} size="sm" shape="pill" variant={branchId === b.id ? "primary" : "secondary"} onPress={() => setBranchId(b.id)}>
                    {isArabic ? b.nameAr : b.name}
                  </Button>
                ))}
              </Cluster>
            </Stack>

            <Separator />

            {error ? <Alert tone="danger" title={error} /> : null}

            {mode === "pin" ? (
              <Stack gap="md">
                <OtpInput
                  label={t("staff::auth.pinLabel")}
                  description={t("staff::auth.pinHint")}
                  length={6}
                  value={pin}
                  onChange={setPin}
                />
                <Button isFullWidth isLoading={busy} startIcon="lock-open" onPress={() => void handlePinSubmit()}>
                  {t("staff::auth.signInPin")}
                </Button>
              </Stack>
            ) : (
              <Stack gap="md">
                <TextField
                  label={t("staff::auth.inviteCodeLabel")}
                  placeholder={t("staff::auth.inviteCodePlaceholder")}
                  value={inviteCode}
                  onChange={setInviteCode}
                  isRequired
                />
                <TextField
                  label={t("staff::auth.fullNameLabel")}
                  placeholder={t("staff::auth.fullNamePlaceholder")}
                  value={fullName}
                  onChange={setFullName}
                  isRequired
                />
                <Button isFullWidth isLoading={busy} startIcon="user-plus" onPress={() => void handleInviteSubmit()}>
                  {t("staff::auth.acceptInvite")}
                </Button>
              </Stack>
            )}
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
