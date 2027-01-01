/**
 * Stackra file contract:
 * Purpose: cart totals calculation and state types for the Organza Till renderer.
 * Boundary: isomorphic pure calculation.
 * Runtime: isomorphic
 * Governing contract: ADR 0305 (rule 10)
 */
import type { tillCatalog } from "#src/renderer/data/fashion-catalog";

type GarmentProduct = (typeof tillCatalog.products)[number];
type GarmentVariant = GarmentProduct["variants"][number];
type PromoRule = (typeof tillCatalog.promoRules)[number];
type StaffMember = (typeof tillCatalog.staffRoster)[number];

interface CartLine {
  readonly id: string;
  readonly product: GarmentProduct;
  readonly variant: GarmentVariant;
  readonly quantity: number;
  readonly lineDiscountMinor: number;
}

interface ParkedSale {
  readonly id: string;
  readonly label: string;
  readonly parkedAt: string;
  readonly lines: readonly CartLine[];
  readonly promo: PromoRule | null;
}

interface CompletedSale {
  readonly id: string;
  readonly completedAt: string;
  readonly cashier: StaffMember;
  readonly lines: readonly CartLine[];
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly vatMinor: number;
  readonly totalMinor: number;
  readonly cashTenderMinor: number;
  readonly cardTenderMinor: number;
  readonly changeMinor: number;
  readonly receiptLines: readonly string[];
  readonly status: "completed" | "refunded" | "exchanged";
  readonly synced: boolean;
  readonly offlineSequence?: number;
}

interface ShiftState {
  readonly id: string;
  readonly openedAt: string;
  readonly openedBy: StaffMember;
  readonly openingFloatMinor: number;
  readonly cashSalesMinor: number;
  readonly cardSalesMinor: number;
  readonly cashDropsMinor: number;
  readonly refundsMinor: number;
  readonly transactionCount: number;
}

/** Shared state types and pure cart calculation for the Organza Till. */
export const tillState = {
  computeCartTotals(lines: readonly CartLine[], promo: PromoRule | null) {
    const subtotalMinor = lines.reduce(
      (sum, line) => sum + line.product.priceMinor * line.quantity - line.lineDiscountMinor,
      0,
    );
    const promoDiscountMinor = promo ? Math.round((subtotalMinor * promo.percentOff) / 100) : 0;
    const taxableMinor = Math.max(0, subtotalMinor - promoDiscountMinor);
    const vatMinor = Math.round(taxableMinor * 0.15);
    const totalMinor = taxableMinor + vatMinor;
    return { subtotalMinor, discountMinor: promoDiscountMinor, vatMinor, totalMinor };
  },
  _types: undefined as unknown as {
    TillTab: "register" | "orders" | "shift" | "hardware";
    CartLine: CartLine;
    ParkedSale: ParkedSale;
    CompletedSale: CompletedSale;
    ShiftState: ShiftState;
  },
} as const;
