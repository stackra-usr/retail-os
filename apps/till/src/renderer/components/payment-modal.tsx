/**
 * Stackra file contract:
 * Purpose: Confirm online cash sales before printing or opening the drawer.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0253; ADR 0305 (rule 10)
 */
import { useLocale, useMoney } from "@stackra/i18n/react";
import {
  Alert,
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
import { confirmCash, type CheckoutSession } from "#src/renderer/api/cash-sale";
import { useRef, useState, type ReactElement } from "react";

import { tillFormatters } from "#src/hardware/till-formatters";
import { posClient } from "#src/renderer/api/pos-client";
import type { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import { tillState } from "#src/renderer/types/till-state";

type PromoRule = (typeof tillCatalog.promoRules)[number];
type StaffMember = (typeof tillCatalog.staffRoster)[number];

interface PaymentModalProps {
  readonly session: CheckoutSession | undefined;
  readonly lines: readonly (typeof tillState._types)["CartLine"][];
  readonly promo: PromoRule | null;
  readonly cashier: StaffMember;
  readonly offlineMode: boolean;
  readonly onClose: () => void;
  readonly onComplete: (sale: (typeof tillState._types)["CompletedSale"]) => void;
}

/** Cash checkout for a provisioned till. */
export function PaymentModal({
  session,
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
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [completedSale, setCompletedSale] = useState<
    (typeof tillState._types)["CompletedSale"] | null
  >(null);

  const cashMinor = Math.round((Number.isFinite(cashSar) ? cashSar : 0) * 100);
  const remainingMinor = Math.max(0, totals.totalMinor - cashMinor);
  const changeMinor = Math.max(0, cashMinor - totals.totalMinor);
  const blocked =
    !session || offlineMode || remainingMinor > 0 || pending || completedSale !== null;

  const handleFinalize = async () => {
    if (blocked || !session || busy.current) return;
    busy.current = true;
    setPending(true);
    try {
      const confirmed = await confirmCash(
        session,
        {
          tenderMinor: cashMinor,
          expectedTotal: totals.totalMinor,
          lines: lines.map((l) => ({ sku: l.variant.sku, quantity: l.quantity })),
          promotionCode: promo?.code ?? "",
        },
        localStorage,
      );
      const orderId = confirmed.receiptNumber;
      const nowIso = new Date().toISOString();
      const payments: { method: string; amount: string }[] = [];
      if (cashMinor > 0) payments.push({ method: m.payment.cash, amount: money(cashMinor, "SAR") });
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

      const sale: (typeof tillState._types)["CompletedSale"] = {
        id: confirmed.saleId,
        completedAt: nowIso,
        cashier,
        lines,
        subtotalMinor: totals.subtotalMinor,
        discountMinor: totals.discountMinor,
        vatMinor: totals.vatMinor,
        totalMinor: totals.totalMinor,
        cashTenderMinor: cashMinor,
        cardTenderMinor: 0,
        changeMinor,
        receiptLines,
        status: "completed",
        synced: true,
      };
      setCompletedSale(sale);
      onComplete(sale);
      confirmed.acknowledge();
      try {
        const printed = await posClient.invokeBridge("peripherals.receipt.print", {
          orderId,
          lines: receiptLines,
        });
        if (!printed.ok) toast.danger(printed.error.message);
        if (cashMinor > 0) {
          await posClient.invokeBridge("peripherals.drawer.open");
        }
        await posClient.invokeBridge("peripherals.display.show", {
          lines: [],
          total: money(totals.totalMinor, "SAR"),
          message: lang === "ar" ? "شكراً لتسوقكم من أورجانزا" : "Thank you for shopping at Organza",
        });
      } catch {
        toast.danger(
          lang === "ar" ? "تم البيع، تحقق من الأجهزة" : "Sale recorded. Check peripherals.",
        );
      }
    } catch {
      toast.danger(
        lang === "ar"
          ? "تحقق من البيع قبل تغيير السلة"
          : "Check the sale before changing the cart. Retry only the same sale.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onOpenChange={(isOpen) => {
        if (!isOpen && !busy.current) onClose();
      }}
    >
      {completedSale ? (
        <Stack gap="md">
          <Heading level={3}>{m.payment.doneTitle}</Heading>
          <Alert
            tone="success"
            title={`${m.payment.doneTitle} · ${completedSale.id}`}
            description={lang === "ar" ? "تم تأكيد البيع" : "Sale confirmed by POS"}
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
                const reprint = await posClient.invokeBridge("peripherals.receipt.print", {
                  orderId: completedSale.id,
                  lines: [...completedSale.receiptLines],
                });
                if (!reprint.ok) return void toast.danger(reprint.error.message);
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

          <Text>
            {lang === "ar"
              ? "نقداً فقط. الدفع بالبطاقة غير متاح."
              : "Cash only. Card and split payments are unavailable."}
          </Text>
          {(!session || offlineMode) && (
            <Text>
              {lang === "ar"
                ? "يلزم الاتصال وفتح وردية معتمدة"
                : "Checkout requires an online, authenticated shift on an enrolled till."}
            </Text>
          )}
          <Separator />

          <NumberField
            label={`${m.payment.cash} (SAR)`}
            isDisabled={pending}
            value={cashSar}
            onChange={(v) => setCashSar(v !== null && Number.isFinite(v) ? Math.max(0, v) : 0)}
            minValue={0}
          />

          <Button
            size="lg"
            variant="primary"
            className="w-full"
            isDisabled={blocked}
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
