/**
 * Stackra file contract:
 * Purpose: shift open/close, cash drop and blind-count variance view built with @stackra/ui/react.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0305 (rule 10)
 */
import { useLocale, useMoney } from "@stackra/i18n/react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Cluster,
  Grid,
  Heading,
  Icon,
  NumberField,
  Separator,
  Stack,
  Stat,
  Text,
  toast,
} from "@stackra/ui/react";
import { useState, type ReactElement } from "react";

import { posClient } from "#src/renderer/api/pos-client";
import type { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import type { tillState } from "#src/renderer/types/till-state";

type StaffMember = (typeof tillCatalog.staffRoster)[number];

interface ShiftViewProps {
  readonly shift: (typeof tillState._types)["ShiftState"] | null;
  readonly cashier: StaffMember;
  readonly offlineMode: boolean;
  readonly onOpenShift: (openingFloatMinor: number) => void;
  readonly onCashDrop: (amountMinor: number) => void;
  readonly onCloseShift: () => void;
}

/** Cashier shift open/close and drawer reconciliation view. */
export function ShiftView({
  shift,
  cashier,
  offlineMode,
  onOpenShift,
  onCashDrop,
  onCloseShift,
}: ShiftViewProps): ReactElement {
  const { locale } = useLocale();
  const money = useMoney();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const [openingSar, setOpeningSar] = useState(1000);
  const [dropSar, setDropSar] = useState(200);
  const [countedSar, setCountedSar] = useState(0);

  if (!shift) {
    return (
      <Card className="max-w-lg mx-auto my-8 border border-default">
        <div className="p-6">
          <Stack gap="md">
            <Heading level={3}>{m.shift.openTitle}</Heading>
            <Text type="small" tone="muted">
              {m.shift.openDesc}
            </Text>
            <NumberField
              label={m.shift.openingFloat}
              value={openingSar}
              onChange={(v) => setOpeningSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0)}
              minValue={0}
            />
            <Button
              variant="primary"
              size="lg"
              onPress={async () => {
                const floatMinor = Math.round(openingSar * 100);
                await posClient.invokeBridge("peripherals.drawer.open");
                await posClient.callPosAction(
                  "shifts/open-shift",
                  { cashierId: cashier.id, openingFloatMinor: floatMinor },
                  { offline: offlineMode },
                );
                onOpenShift(floatMinor);
                toast.success(
                  lang === "ar"
                    ? "تم فتح الوردية وفتح الدرج"
                    : "Shift opened and cash drawer kicked",
                );
              }}
            >
              <Icon name="play" size="sm" />
              {m.shift.openShift}
            </Button>
          </Stack>
        </div>
      </Card>
    );
  }

  const expectedCashMinor =
    shift.openingFloatMinor + shift.cashSalesMinor - shift.cashDropsMinor - shift.refundsMinor;
  const countedMinor = Math.round(countedSar * 100);
  const varianceMinor = countedSar > 0 ? countedMinor - expectedCashMinor : 0;

  return (
    <Stack gap="md" className="p-4">
      <Cluster justify="between" align="center">
        <Stack gap="xs">
          <Heading level={3}>{`${m.shift.title} · ${shift.id}`}</Heading>
          <Text type="caption" tone="muted">
            {`${lang === "ar" ? shift.openedBy.nameAr : shift.openedBy.nameEn} · ${shift.openedAt.slice(0, 19).replace("T", " ")}`}
          </Text>
        </Stack>
        <Badge tone="success" variant="soft">
          {"Active"}
        </Badge>
      </Cluster>

      <Grid columns={4} gap="sm">
        <Card>
          <div className="p-4">
            <Stat
              label={m.shift.grossSales}
              value={money(shift.cashSalesMinor + shift.cardSalesMinor, "SAR")}
            />
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Stat label={m.shift.expectedCash} value={money(expectedCashMinor, "SAR")} />
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Stat label={m.shift.cardSales} value={money(shift.cardSalesMinor, "SAR")} />
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Stat label={m.shift.transactions} value={String(shift.transactionCount)} />
          </div>
        </Card>
      </Grid>

      <Grid columns={2} gap="md">
        <Card>
          <div className="p-4">
            <Stack gap="sm">
              <Heading level={4}>{m.shift.cashDrop}</Heading>
              <NumberField
                label="SAR"
                value={dropSar}
                onChange={(v) => setDropSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0)}
                minValue={0}
              />
              <Button
                variant="secondary"
                onPress={async () => {
                  const minor = Math.round(dropSar * 100);
                  await posClient.invokeBridge("peripherals.drawer.open");
                  await posClient.callPosAction(
                    "shifts/record-drawer-cash",
                    { shiftId: shift.id, deltaMinor: -minor },
                    { offline: offlineMode },
                  );
                  onCashDrop(minor);
                  toast.success(lang === "ar" ? "تم تسجيل السحب النقدي" : "Cash drop recorded");
                }}
              >
                <Icon name="banknote" size="sm" />
                {m.shift.cashDrop}
              </Button>
            </Stack>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <Stack gap="sm">
              <Heading level={4}>{m.shift.closeShift}</Heading>
              <NumberField
                label={m.shift.countedCash}
                value={countedSar}
                onChange={(v) =>
                  setCountedSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0)
                }
                minValue={0}
              />
              {countedSar > 0 && (
                <Alert
                  tone={varianceMinor === 0 ? "success" : "warning"}
                  title={`${m.shift.variance}: ${money(Math.abs(varianceMinor), "SAR")} (${varianceMinor >= 0 ? "+" : "-"})`}
                />
              )}
              <Separator />
              <Button
                variant="danger"
                onPress={async () => {
                  await posClient.callPosAction(
                    "shifts/close-shift",
                    { shiftId: shift.id, countedMinor },
                    { offline: offlineMode },
                  );
                  onCloseShift();
                  toast.success(lang === "ar" ? "تم إغلاق الوردية" : "Shift closed");
                }}
              >
                <Icon name="lock" size="sm" />
                {m.shift.closeShift}
              </Button>
            </Stack>
          </div>
        </Card>
      </Grid>
    </Stack>
  );
}
