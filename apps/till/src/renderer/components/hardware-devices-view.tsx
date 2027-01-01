/**
 * Stackra file contract:
 * Purpose: diagnostics and control view for all seven @stackra/peripherals POS ports,
 *          @stackra/native-customer-display and @stackra/devices identity, pairing, telemetry,
 *          commands and sequence-ordered offline sync queue.
 * Boundary: browser presentation only; hardware calls go through Electron preload bridge.
 * Runtime: browser
 * Governing contract: ADR 0235; ADR 0253; ADR 0305 (rule 10)
 */
import { CommandStatus } from "@stackra/devices/contracts";
import { useLocale } from "@stackra/i18n/react";
import {
  Badge,
  Button,
  Card,
  Cluster,
  Grid,
  Heading,
  Icon,
  PropertyList,
  Separator,
  Stack,
  StatusBadge,
  Switch,
  Text,
  toast,
} from "@stackra/ui/react";
import { useCallback, useEffect, useState, type ReactElement } from "react";

import type { createTillDevice } from "#src/devices/till-device";
import { tillFormatters } from "#src/hardware/till-formatters";
import { posClient } from "#src/renderer/api/pos-client";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";

type TillDeviceSnapshot = Awaited<ReturnType<ReturnType<typeof createTillDevice>["snapshot"]>>;
type PortStatusMap = Record<string, { ok: boolean; driver: string }>;

interface HardwareDevicesViewProps {
  readonly offlineMode: boolean;
  readonly onToggleOffline: (offline: boolean) => void;
  readonly onSimulatedScan: (code: string) => void;
}

/** Peripherals and @stackra/devices diagnostics and sync control view. */
export function HardwareDevicesView({
  offlineMode,
  onToggleOffline,
  onSimulatedScan,
}: HardwareDevicesViewProps): ReactElement {
  const { locale } = useLocale();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const [ports, setPorts] = useState<PortStatusMap>({});
  const [device, setDevice] = useState<TillDeviceSnapshot | null>(null);
  const [scaleReading, setScaleReading] = useState<string>("—");

  const refresh = useCallback(async () => {
    const [pRes, dRes] = await Promise.all([
      posClient.invokeBridge<PortStatusMap>("peripherals.status"),
      posClient.invokeBridge<TillDeviceSnapshot>("devices.snapshot"),
    ]);
    if (pRes.ok) setPorts(pRes.data);
    if (dRes.ok) setDevice(dRes.data);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      posClient.invokeBridge<PortStatusMap>("peripherals.status"),
      posClient.invokeBridge<TillDeviceSnapshot>("devices.snapshot"),
    ]).then(([pRes, dRes]) => {
      if (!active) return;
      if (pRes.ok) setPorts(pRes.data);
      if (dRes.ok) setDevice(dRes.data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Stack gap="md" className="p-4">
      <Cluster justify="between" align="center">
        <Stack gap="xs">
          <Heading level={3}>{m.hardware.title}</Heading>
          <Text type="caption" tone="muted">{`POS API: ${posClient.apiOrigin}`}</Text>
        </Stack>
        <Cluster gap="sm" align="center">
          <Switch
            value={offlineMode}
            onChange={onToggleOffline}
            label={offlineMode ? m.hardware.offlineMode : m.hardware.onlineMode}
          />
          <Button size="sm" variant="secondary" onPress={() => void refresh()}>
            <Icon name="refresh-cw" size="sm" />
          </Button>
        </Cluster>
      </Cluster>

      <Card>
        <div className="p-4">
          <Stack gap="md">
            <Heading level={4}>{m.hardware.peripheralsTitle}</Heading>
            <Grid columns={4} gap="sm">
              {Object.entries(ports).map(([portName, info]) => (
                <Card key={portName} variant="secondary">
                  <div className="p-3">
                    <Stack gap="xs">
                      <Cluster justify="between" align="center">
                        <Text type="caption" className="font-semibold">
                          {portName}
                        </Text>
                        <StatusBadge tone={info.ok ? "success" : "warning"}>
                          {info.ok ? "Ready" : "Standby"}
                        </StatusBadge>
                      </Cluster>
                      <Text type="caption" tone="muted">
                        {info.driver}
                      </Text>
                    </Stack>
                  </div>
                </Card>
              ))}
            </Grid>

            <Separator />

            <Cluster gap="xs">
              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const res = await posClient.invokeBridge("peripherals.receipt.print", {
                    orderId: "TEST-001",
                    lines: ["ORGANZA TILL TEST", "ESC/POS ReceiptPrinter OK"],
                  });
                  if (res.ok) toast.success("ESC/POS test receipt printed");
                  else toast.danger(res.error.message);
                }}
              >
                <Icon name="printer" size="sm" />
                {m.hardware.testPrint}
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const label = tillFormatters.buildGarmentHangTagLabel({
                    sku: "ORG-ABY-BG-M",
                    barcode: "6281001000028",
                    name: "Shot-Organza Silk Abaya",
                    size: "M",
                    color: "Burgundy",
                    priceFormatted: "SAR 1,450.00",
                  });
                  const res = await posClient.invokeBridge("peripherals.label.print", label);
                  if (res.ok) toast.success("ZPL hang-tag sent to LabelPrinter");
                  else toast.danger(res.error.message);
                }}
              >
                <Icon name="tag" size="sm" />
                {m.hardware.testLabel}
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const res = await posClient.invokeBridge("peripherals.drawer.open");
                  if (res.ok) toast.success("CashDrawer kick pulse sent");
                  else toast.danger(res.error.message);
                }}
              >
                <Icon name="inbox" size="sm" />
                {m.hardware.testDrawer}
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const code = "6281001000028";
                  await posClient.invokeBridge("peripherals.scanner.simulate", { code });
                  onSimulatedScan(code);
                  toast.success(`Simulated HID barcode scan: ${code}`);
                }}
              >
                <Icon name="scan-barcode" size="sm" />
                {m.hardware.testScan}
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const res = await posClient.invokeBridge<{ grams?: number; weight?: number }>(
                    "peripherals.scale.read",
                  );
                  if (res.ok) {
                    const g = res.data?.grams ?? res.data?.weight ?? 0;
                    setScaleReading(`${g} g`);
                    toast.success(`Scale reading: ${g} g`);
                  } else {
                    toast.danger(res.error.message);
                  }
                }}
              >
                <Icon name="scale" size="sm" />
                {`${m.hardware.testScale} (${scaleReading})`}
              </Button>

              <Button
                size="sm"
                variant="primary"
                onPress={async () => {
                  const res = await posClient.invokeBridge("platform.secondScreen.show", {
                    route: "/?view=customer-display",
                  });
                  if (res.ok) toast.success("Customer Display window launched");
                  else
                    toast.warning(
                      "No secondary monitor detected — open ?view=customer-display in a second window",
                    );
                }}
              >
                <Icon name="monitor" size="sm" />
                {m.hardware.openSecondScreen}
              </Button>

              <Button
                size="sm"
                variant="secondary"
                onPress={async () => {
                  const res = await posClient.invokeBridge("peripherals.terminal.pair", {
                    address: "tcp://192.168.1.45:8443",
                    label: "Counter #1 ECR",
                  });
                  if (res.ok) toast.success("CardTerminal paired");
                  else toast.danger(res.error.message);
                }}
              >
                <Icon name="credit-card" size="sm" />
                {m.hardware.pairTerminal}
              </Button>
            </Cluster>
          </Stack>
        </div>
      </Card>

      <Card>
        <div className="p-4">
          <Stack gap="md">
            <Heading level={4}>{m.hardware.devicesTitle}</Heading>
            {device && (
              <>
                <PropertyList
                  items={[
                    {
                      id: "deviceId",
                      label: "Device Identity (StoredDeviceIdentityDriver)",
                      value: device.deviceId,
                    },
                    { id: "pairingState", label: "Pairing State", value: device.pairingState },
                    { id: "pairingCode", label: "Pairing Code", value: device.pairingCode ?? "—" },
                    {
                      id: "lastSeq",
                      label: "Last Acknowledged Sequence",
                      value: `#${device.lastAcknowledgedSequence}`,
                    },
                    {
                      id: "pending",
                      label: "Pending Offline Calls",
                      value: String(device.pendingOfflineCalls.length),
                    },
                    {
                      id: "telemetry",
                      label: "Telemetry Reports Sent",
                      value: String(device.telemetryHistory.length),
                    },
                  ]}
                />

                <Cluster gap="xs">
                  <Button
                    size="sm"
                    variant="secondary"
                    onPress={async () => {
                      const res = await posClient.invokeBridge<{ code: string }>(
                        "devices.pair.start",
                        {
                          storeLabel: "Organza Riyadh Flagship",
                        },
                      );
                      if (res.ok) {
                        toast.success(`Pairing code: ${res.data.code}`);
                        void refresh();
                      }
                    }}
                  >
                    <Icon name="link" size="sm" />
                    {m.hardware.generatePairing}
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    onPress={async () => {
                      await posClient.invokeBridge("devices.telemetry.report", {
                        readings: [
                          {
                            metric: "till.offline_queue",
                            value: device.pendingOfflineCalls.length,
                            at: new Date().toISOString(),
                          },
                          { metric: "till.printer_ready", value: 1, at: new Date().toISOString() },
                        ],
                      });
                      toast.success("Telemetry batch recorded");
                      void refresh();
                    }}
                  >
                    <Icon name="activity" size="sm" />
                    {m.hardware.reportTelemetry}
                  </Button>

                  <Button
                    size="sm"
                    variant="primary"
                    isDisabled={device.pendingOfflineCalls.length === 0}
                    onPress={async () => {
                      const res = await posClient.invokeBridge<{
                        synced: number;
                        lastAcknowledgedSequence: number;
                      }>("devices.offline.flush");
                      if (res.ok) {
                        toast.success(
                          `Flushed ${res.data.synced} calls (seq #${res.data.lastAcknowledgedSequence})`,
                        );
                        void refresh();
                      }
                    }}
                  >
                    <Icon name="cloud-upload" size="sm" />
                    {`${m.hardware.syncNow} (${device.pendingOfflineCalls.length})`}
                  </Button>
                </Cluster>

                {device.pendingCommands.length > 0 && (
                  <>
                    <Separator />
                    <Stack gap="xs">
                      <Text type="small" className="font-semibold">
                        {"Pending Hub Commands"}
                      </Text>
                      {device.pendingCommands.map((cmd) => {
                        const c = cmd as unknown as { id: string; kind: string };
                        return (
                          <Cluster
                            key={c.id}
                            justify="between"
                            align="center"
                            className="bg-surface-secondary px-3 py-2"
                          >
                            <Cluster gap="xs" align="center">
                              <Badge variant="soft" tone="accent">
                                {c.kind}
                              </Badge>
                              <Text type="caption">{c.id}</Text>
                            </Cluster>
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={async () => {
                                await posClient.invokeBridge("devices.command.ack", {
                                  commandId: c.id,
                                  status: CommandStatus.Done,
                                });
                                toast.success(`Acknowledged ${c.id}`);
                                void refresh();
                              }}
                            >
                              {"Ack Done"}
                            </Button>
                          </Cluster>
                        );
                      })}
                    </Stack>
                  </>
                )}
              </>
            )}
          </Stack>
        </div>
      </Card>
    </Stack>
  );
}
