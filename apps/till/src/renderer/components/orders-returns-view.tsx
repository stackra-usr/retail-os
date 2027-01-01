/**
 * Stackra file contract:
 * Purpose: parked sales recall and completed orders return/exchange/reprint view built with @stackra/ui/react.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0305 (rule 10)
 */
import { useLocale, useMoney } from "@stackra/i18n/react";
import {
  Badge,
  Button,
  Card,
  Cluster,
  EmptyState,
  Icon,
  Stack,
  Tabs,
  Text,
  toast,
} from "@stackra/ui/react";
import { useState, type ReactElement } from "react";

import { posClient } from "#src/renderer/api/pos-client";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import type { tillState } from "#src/renderer/types/till-state";

interface OrdersReturnsViewProps {
  readonly parkedSales: readonly (typeof tillState._types)["ParkedSale"][];
  readonly completedSales: readonly (typeof tillState._types)["CompletedSale"][];
  readonly offlineMode: boolean;
  readonly onRecallParked: (sale: (typeof tillState._types)["ParkedSale"]) => void;
  readonly onDiscardParked: (id: string) => void;
  readonly onRefundSale: (sale: (typeof tillState._types)["CompletedSale"]) => void;
  readonly onExchangeSale: (sale: (typeof tillState._types)["CompletedSale"]) => void;
}

/** Parked baskets, completed receipts, returns and size/color exchanges view. */
export function OrdersReturnsView({
  parkedSales,
  completedSales,
  offlineMode,
  onRecallParked,
  onDiscardParked,
  onRefundSale,
  onExchangeSale,
}: OrdersReturnsViewProps): ReactElement {
  const { locale } = useLocale();
  const money = useMoney();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];
  const [tab, setTab] = useState("parked");

  return (
    <Stack gap="md" className="p-4">
      <Tabs
        selectedKeys={[tab]}
        onSelectionChange={(keys) => setTab(keys[0] ?? "parked")}
        items={[
          {
            id: "parked",
            label: `${m.orders.parkedTab} (${parkedSales.length})`,
            content:
              parkedSales.length === 0 ? (
                <EmptyState title={m.orders.noParked} />
              ) : (
                <Stack gap="sm" className="pt-3">
                  {parkedSales.map((p) => (
                    <Card key={p.id}>
                      <div className="p-4">
                        <Cluster justify="between" align="center">
                          <Stack gap="xs">
                            <Text className="font-semibold">{p.label}</Text>
                            <Text type="caption" tone="muted">
                              {`${p.lines.reduce((s, l) => s + l.quantity, 0)} ${m.cart.itemsCount} · ${p.parkedAt.slice(11, 19)}`}
                            </Text>
                          </Stack>
                          <Cluster gap="xs">
                            <Button size="sm" variant="primary" onPress={() => onRecallParked(p)}>
                              <Icon name="rotate-ccw" size="sm" />
                              {m.orders.recall}
                            </Button>
                            <Button size="sm" variant="ghost" onPress={() => onDiscardParked(p.id)}>
                              {m.orders.voidParked}
                            </Button>
                          </Cluster>
                        </Cluster>
                      </div>
                    </Card>
                  ))}
                </Stack>
              ),
          },
          {
            id: "completed",
            label: `${m.orders.completedTab} (${completedSales.length})`,
            content:
              completedSales.length === 0 ? (
                <EmptyState title={m.orders.noCompleted} />
              ) : (
                <Stack gap="sm" className="pt-3">
                  {completedSales.map((sale) => (
                    <Card key={sale.id}>
                      <div className="p-4">
                        <Cluster justify="between" align="center" gap="md">
                          <Stack gap="xs">
                            <Cluster gap="xs" align="center">
                              <Text className="font-semibold">{sale.id}</Text>
                              <Badge
                                tone={
                                  sale.status === "completed"
                                    ? "success"
                                    : sale.status === "refunded"
                                      ? "danger"
                                      : "warning"
                                }
                                variant="soft"
                              >
                                {sale.status}
                              </Badge>
                              {!sale.synced && (
                                <Badge tone="warning" variant="soft">
                                  {`Offline #${sale.offlineSequence ?? 1}`}
                                </Badge>
                              )}
                            </Cluster>
                            <Text type="caption" tone="muted">
                              {`${sale.lines.map((l) => `${l.quantity}x ${l.variant.sku}`).join(", ")} · ${money(sale.totalMinor, "SAR")}`}
                            </Text>
                          </Stack>
                          <Cluster gap="xs">
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={async () => {
                                await posClient.invokeBridge("peripherals.receipt.print", {
                                  orderId: sale.id,
                                  lines: [...sale.receiptLines],
                                });
                                toast.success(
                                  lang === "ar" ? "تمت إعادة طباعة الإيصال" : "Receipt reprinted",
                                );
                              }}
                            >
                              <Icon name="printer" size="sm" />
                              {m.orders.reprint}
                            </Button>
                            {sale.status === "completed" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onPress={() => onExchangeSale(sale)}
                                >
                                  <Icon name="repeat" size="sm" />
                                  {m.orders.exchange}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onPress={async () => {
                                    await posClient.callPosAction(
                                      "returns/refund-sale",
                                      { orderId: sale.id, totalMinor: sale.totalMinor },
                                      { offline: offlineMode },
                                    );
                                    await posClient.invokeBridge("peripherals.drawer.open");
                                    onRefundSale(sale);
                                    toast.success(
                                      lang === "ar"
                                        ? `تم استرجاع الطلب ${sale.id}`
                                        : `Refunded ${sale.id}`,
                                    );
                                  }}
                                >
                                  <Icon name="undo" size="sm" />
                                  {m.orders.refund}
                                </Button>
                              </>
                            )}
                          </Cluster>
                        </Cluster>
                      </div>
                    </Card>
                  ))}
                </Stack>
              ),
          },
        ]}
      />
    </Stack>
  );
}
