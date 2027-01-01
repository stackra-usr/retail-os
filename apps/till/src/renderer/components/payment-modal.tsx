/**
 * Stackra file contract:
 * Purpose: split cash/card checkout modal with ECR terminal charge, ESC/POS bilingual receipt printing,
 *          cash drawer kick, CustomerDisplay update and @stackra/devices offline queueing.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0253; ADR 0305 (rule 10)
 */
import { useLocale, useMoney } from "@stackra/i18n/react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Cluster,
  Heading,
  Icon,
  Modal,
  NumberField,
  PropertyList,
  Separator,
  Stack,
  Text,
  toast,
} from "@stackra/ui/react";
import { useState, type ReactElement } from "react";

import { tillFormatters } from "#src/hardware/till-formatters";
import { posClient } from "#src/renderer/api/pos-client";
import type { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import { tillState } from "#src/renderer/types/till-state";

type PromoRule = (typeof tillCatalog.promoRules)[number];
type StaffMember = (typeof tillCatalog.staffRoster)[number];

interface PaymentModalProps {
  readonly open: boolean;
  readonly lines: readonly (typeof tillState._types)["CartLine"][];
  readonly promo: PromoRule | null;
  readonly cashier: StaffMember;
  readonly offlineMode: boolean;
  readonly onClose: () => void;
  readonly onComplete: (sale: (typeof tillState._types)["CompletedSale"]) => void;
}

function nextOrderMeta(): { orderId: string; nowIso: string } {
  const now = Date.now();
  return { orderId: `ORG-${String(now).slice(-6)}`, nowIso: new Date(now).toISOString() };
}

/** Split payment, ECR card terminal charge and bilingual receipt preview modal. */
export function PaymentModal({
  open,
  lines,
  promo,
  cashier,
  offlineMode,
  onClose,
  onComplete,
}: PaymentModalProps): ReactElement | null {
  const { locale } = useLocale();
  const money = useMoney();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const totals = tillState.computeCartTotals(lines, promo);
  const totalSar = Number((totals.totalMinor / 100).toFixed(2));

  const [cashSar, setCashSar] = useState<number>(totalSar);
  const [cardSar, setCardSar] = useState<number>(0);
  const [terminalBusy, setTerminalBusy] = useState(false);
  const [cardApproved, setCardApproved] = useState(false);
  const [completedSale, setCompletedSale] = useState<
    (typeof tillState._types)["CompletedSale"] | null
  >(null);

  if (!open) return null;

  const cashMinor = Math.round((Number.isFinite(cashSar) ? cashSar : 0) * 100);
  const cardMinor = Math.round((Number.isFinite(cardSar) ? cardSar : 0) * 100);
  const tenderedMinor = cashMinor + cardMinor;
  const remainingMinor = Math.max(0, totals.totalMinor - tenderedMinor);
  const changeMinor = Math.max(0, tenderedMinor - totals.totalMinor);

  const handleSplitHalf = () => {
    const half = Number((totalSar / 2).toFixed(2));
    setCashSar(half);
    setCardSar(Number((totalSar - half).toFixed(2)));
  };

  const handleChargeTerminal = async () => {
    setTerminalBusy(true);
    const status = await posClient.invokeBridge("peripherals.terminal.status");
    setTerminalBusy(false);
    if (status.ok) {
      setCardApproved(true);
      toast.success(
        lang === "ar" ? "تمت الموافقة عبر جهاز الدفع" : "Card terminal approved payment",
      );
    } else {
      toast.danger(status.error.message);
    }
  };

  const handleFinalize = async () => {
    const { orderId, nowIso } = nextOrderMeta();
    const payments: { method: string; amount: string }[] = [];
    if (cashMinor > 0) payments.push({ method: m.payment.cash, amount: money(cashMinor, "SAR") });
    if (cardMinor > 0) payments.push({ method: m.payment.card, amount: money(cardMinor, "SAR") });

    const receiptLines = tillFormatters.buildOrganzaReceiptLines({
      orderId,
      storeName: lang === "ar" ? "أورجانزا الرياض" : "Organza Riyadh Flagship",
      cashierName: lang === "ar" ? cashier.nameAr : cashier.nameEn,
      timestamp: nowIso.slice(0, 19).replace("T", " "),
      locale: lang,
      currency: "SAR",
      items: lines.map((l) => ({
        name: lang === "ar" ? l.product.nameAr : l.product.nameEn,
        variant: `${l.variant.size} / ${lang === "ar" ? l.variant.colorAr : l.variant.colorEn}`,
        qty: l.quantity,
        lineTotal: money(l.product.priceMinor * l.quantity, "SAR"),
      })),
      subtotal: money(totals.subtotalMinor, "SAR"),
      ...(totals.discountMinor > 0 ? { discount: money(totals.discountMinor, "SAR") } : {}),
      vat: money(totals.vatMinor, "SAR"),
      total: money(totals.totalMinor, "SAR"),
      payments,
      ...(changeMinor > 0 ? { change: money(changeMinor, "SAR") } : {}),
    });

    await posClient.invokeBridge("peripherals.receipt.print", { orderId, lines: receiptLines });
    if (cashMinor > 0) {
      await posClient.invokeBridge("peripherals.drawer.open");
    }
    await posClient.invokeBridge("peripherals.display.show", {
      lines: [],
      total: money(totals.totalMinor, "SAR"),
      message: lang === "ar" ? "شكراً لتسوقكم من أورجانزا" : "Thank you for shopping at Organza",
    });

    const apiRes = await posClient.callPosAction(
      "sales/finalize-cash-sale",
      {
        orderId,
        cashierId: cashier.id,
        totalMinor: totals.totalMinor,
        cashMinor,
        cardMinor,
        lines: lines.map((l) => ({
          sku: l.variant.sku,
          qty: l.quantity,
          unitMinor: l.product.priceMinor,
        })),
      },
      { offline: offlineMode },
    );

    const sale: (typeof tillState._types)["CompletedSale"] = {
      id: orderId,
      completedAt: nowIso,
      cashier,
      lines,
      subtotalMinor: totals.subtotalMinor,
      discountMinor: totals.discountMinor,
      vatMinor: totals.vatMinor,
      totalMinor: totals.totalMinor,
      cashTenderMinor: cashMinor,
      cardTenderMinor: cardMinor,
      changeMinor,
      receiptLines,
      status: "completed",
      synced: apiRes.synced,
      ...(apiRes.sequence !== undefined ? { offlineSequence: apiRes.sequence } : {}),
    };

    setCompletedSale(sale);
    onComplete(sale);
  };

  return (
    <Modal
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      {completedSale ? (
        <Stack gap="md">
          <Heading level={3}>{m.payment.doneTitle}</Heading>
          <Alert
            tone="success"
            title={`${m.payment.doneTitle} · ${completedSale.id}`}
            description={
              completedSale.synced
                ? lang === "ar"
                  ? "تمت المزامنة مع خادم نقاط البيع."
                  : "Synced with POS API."
                : lang === "ar"
                  ? `تم الحفظ في طابور العمل دون اتصال (#${completedSale.offlineSequence ?? 1}).`
                  : `Queued in @stackra/devices offline queue (seq #${completedSale.offlineSequence ?? 1}).`
            }
          />

          <Card variant="secondary">
            <div className="p-3">
              <Text type="caption" tone="muted" className="font-semibold mb-2 block">
                {m.payment.receiptPreview}
              </Text>
              <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed bg-background p-3 border border-default max-h-60 overflow-auto">
                {completedSale.receiptLines.join("\n")}
              </pre>
            </div>
          </Card>

          <Cluster justify="between" gap="sm">
            <Button
              variant="secondary"
              onPress={async () => {
                await posClient.invokeBridge("peripherals.receipt.print", {
                  orderId: completedSale.id,
                  lines: [...completedSale.receiptLines],
                });
                toast.success(lang === "ar" ? "تمت إعادة طباعة الإيصال" : "Receipt reprinted");
              }}
            >
              <Icon name="printer" size="sm" />
              {m.payment.reprint}
            </Button>
            <Button variant="primary" onPress={onClose}>
              {m.payment.newSale}
            </Button>
          </Cluster>
        </Stack>
      ) : (
        <Stack gap="md">
          <Heading level={3}>{m.payment.title}</Heading>
          <PropertyList
            items={[
              { id: "total", label: m.cart.total, value: money(totals.totalMinor, "SAR") },
              { id: "remaining", label: m.payment.remaining, value: money(remainingMinor, "SAR") },
              { id: "change", label: m.payment.changeDue, value: money(changeMinor, "SAR") },
            ]}
          />

          <Cluster gap="xs">
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                setCashSar(totalSar);
                setCardSar(0);
              }}
            >
              {`100% ${m.payment.cash}`}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                setCashSar(0);
                setCardSar(totalSar);
              }}
            >
              {`100% ${m.payment.card}`}
            </Button>
            <Button size="sm" variant="secondary" onPress={handleSplitHalf}>
              {"50 / 50 Split"}
            </Button>
          </Cluster>

          <Separator />

          <NumberField
            label={`${m.payment.cash} (SAR)`}
            value={cashSar}
            onChange={(v) => setCashSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0)}
            minValue={0}
          />

          <NumberField
            label={`${m.payment.card} (SAR)`}
            value={cardSar}
            onChange={(v) => {
              setCardSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0);
              setCardApproved(false);
            }}
            minValue={0}
          />

          {cardMinor > 0 && (
            <Cluster justify="between" align="center">
              <Badge tone={cardApproved ? "success" : "warning"} variant="soft">
                {cardApproved ? "ECR Approved" : "Awaiting ECR Terminal"}
              </Badge>
              <Button
                size="sm"
                variant="secondary"
                isDisabled={terminalBusy}
                onPress={() => void handleChargeTerminal()}
              >
                <Icon name="credit-card" size="sm" />
                {m.payment.chargeTerminal}
              </Button>
            </Cluster>
          )}

          <Button
            size="lg"
            variant="primary"
            className="w-full"
            isDisabled={remainingMinor > 0}
            onPress={() => void handleFinalize()}
          >
            <Icon name="check" size="sm" />
            {m.payment.completeSale}
          </Button>
        </Stack>
      )}
    </Modal>
  );
}
