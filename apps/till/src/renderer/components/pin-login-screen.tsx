/**
 * Stackra file contract:
 * Purpose: Organza Till cashier PIN sign-in screen built 100% on @stackra/ui/react and @stackra/i18n/react.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0305 (rule 10)
 */
import { useLocale } from "@stackra/i18n/react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Cluster,
  Grid,
  Heading,
  Icon,
  PasswordField,
  Separator,
  Stack,
  Surface,
  Text,
} from "@stackra/ui/react";
import { useState, type ReactElement } from "react";

import organzaArDark from "#src/renderer/assets/brand/organza-horizontal-ar-dark.svg";
import organzaArLight from "#src/renderer/assets/brand/organza-horizontal-ar-light.svg";
import organzaEnDark from "#src/renderer/assets/brand/organza-horizontal-en-dark.svg";
import organzaEnLight from "#src/renderer/assets/brand/organza-horizontal-en-light.svg";
import { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";

type StaffMember = (typeof tillCatalog.staffRoster)[number];

interface PinLoginScreenProps {
  readonly dark: boolean;
  readonly onToggleDark: () => void;
  readonly onUnlock: (staff: StaffMember) => void;
}

/** Cashier PIN lock screen for the Organza Till. */
export function PinLoginScreen({
  dark,
  onToggleDark,
  onUnlock,
}: PinLoginScreenProps): ReactElement {
  const { locale, setLocale } = useLocale();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const [selectedStaff, setSelectedStaff] = useState<StaffMember>(tillCatalog.staffRoster[0]);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  const logoSrc =
    lang === "ar" ? (dark ? organzaArDark : organzaArLight) : dark ? organzaEnDark : organzaEnLight;

  const submitPin = (candidate: string) => {
    const match = tillCatalog.staffRoster.find((s) => s.pin === candidate);
    if (match) {
      setError(null);
      onUnlock(match);
    } else {
      setError(m.pin.invalidPin);
      setPin("");
    }
  };

  const pushDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(null);
    if (next.length === 4) {
      submitPin(next);
    }
  };

  return (
    <Surface className="min-h-screen w-full bg-background flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 border-b border-default">
        <Cluster gap="sm" align="center">
          <img src={logoSrc} alt={m.brand.name} className="h-7 w-auto" />
          <Badge variant="soft" tone="accent">
            {m.pin.store}
          </Badge>
        </Cluster>
        <Cluster gap="sm" align="center">
          <Button
            size="sm"
            variant="secondary"
            onPress={() => void setLocale((lang === "en" ? "ar" : "en") as never)}
          >
            <Icon name="languages" size="sm" />
            {lang === "en" ? "العربية" : "English"}
          </Button>
          <Button size="sm" variant="ghost" onPress={onToggleDark}>
            <Icon name={dark ? "sun" : "moon"} size="sm" />
          </Button>
        </Cluster>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md border border-default">
          <div className="p-6">
            <Stack gap="md">
              <Stack gap="xs" className="text-center items-center">
                <Heading level={2} className="organza-display text-2xl">
                  {m.pin.title}
                </Heading>
                <Text type="small" tone="muted">
                  {m.pin.subtitle}
                </Text>
              </Stack>

              <Grid columns={2} gap="sm">
                {tillCatalog.staffRoster.map((member) => {
                  const active = member.id === selectedStaff.id;
                  return (
                    <Button
                      key={member.id}
                      variant={active ? "primary" : "secondary"}
                      className="h-auto py-3 flex-col items-start text-start"
                      onPress={() => {
                        setSelectedStaff(member);
                        setError(null);
                      }}
                    >
                      <Text type="small" className="font-semibold">
                        {lang === "ar" ? member.nameAr : member.nameEn}
                      </Text>
                      <Text type="caption" tone="muted">
                        {`${lang === "ar" ? member.roleAr : member.roleEn} · PIN ${member.pin}`}
                      </Text>
                    </Button>
                  );
                })}
              </Grid>

              <Separator />

              <PasswordField
                label={m.pin.pinLabel}
                value={pin}
                onChange={(val) => {
                  setPin(val.slice(0, 4));
                  setError(null);
                }}
                placeholder="••••"
              />

              {error && <Alert tone="danger" title={error} />}

              <Grid columns={3} gap="sm">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <Button key={d} size="lg" variant="secondary" onPress={() => pushDigit(d)}>
                    {d}
                  </Button>
                ))}
                <Button
                  size="lg"
                  variant="ghost"
                  onPress={() => {
                    setPin("");
                    setError(null);
                  }}
                >
                  {m.pin.clear}
                </Button>
                <Button size="lg" variant="secondary" onPress={() => pushDigit("0")}>
                  {"0"}
                </Button>
                <Button size="lg" variant="primary" onPress={() => submitPin(pin)}>
                  <Icon name="check" size="sm" />
                </Button>
              </Grid>

              <Button
                size="lg"
                variant="primary"
                className="w-full"
                onPress={() => submitPin(pin || selectedStaff.pin)}
              >
                {m.pin.unlock}
              </Button>
            </Stack>
          </div>
        </Card>
      </div>
    </Surface>
  );
}
