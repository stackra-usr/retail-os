/**
 * Stackra file contract:
 * Purpose: Public reactive state type for Organza Staff.
 * Boundary: Type definitions only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */

interface Branch {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly city: string;
  readonly status: "open" | "closed";
}

interface BranchVariantStock {
  readonly branchId: string;
  readonly branchName: string;
  readonly size: string;
  readonly color: string;
  readonly colorHex: string;
  readonly onHand: number;
}

interface GarmentSku {
  readonly sku: string;
  readonly barcode: string;
  readonly name: string;
  readonly nameAr: string;
  readonly collection: string;
  readonly priceEgp: number;
  readonly reorderAt: number;
  readonly variants: readonly BranchVariantStock[];
}

interface StaffShift {
  readonly id: string;
  readonly storeId: string;
  readonly staffName: string;
  readonly status: "open" | "closed";
  readonly openedAt: string;
  readonly closedAt?: string | undefined;
  readonly openingFloatEgp: number;
}

interface TransferRequest {
  readonly id: string;
  readonly sku: string;
  readonly garmentName: string;
  readonly size: string;
  readonly color: string;
  readonly fromBranchId: string;
  readonly toBranchId: string;
  readonly quantity: number;
  readonly status: "requested" | "in_transit" | "received";
  readonly createdAt: string;
}

interface StocktakeLine {
  readonly sku: string;
  readonly garmentName: string;
  readonly size: string;
  readonly color: string;
  readonly expected: number;
  readonly counted: number;
}

interface StocktakeSession {
  readonly id: string;
  readonly storeId: string;
  readonly status: "counting" | "posted";
  readonly startedAt: string;
  readonly lines: readonly StocktakeLine[];
}

interface LoyaltyClient {
  readonly id: string;
  readonly name: string;
  readonly phone: string;
  readonly tier: "Atelier VIP" | "Couture Gold" | "Silk Member";
  readonly points: number;
  readonly nextTierPoints: number;
  readonly lifetimeSpendEgp: number;
  readonly lastVisit: string;
  readonly preferredSize: string;
}

interface SaleReceipt {
  readonly id: string;
  readonly receiptNumber: string;
  readonly totalEgp: number;
  readonly itemsCount: number;
  readonly collection: string;
  readonly createdAt: string;
  readonly staffName: string;
}

interface StaffSession {
  readonly signedIn: boolean;
  readonly staffId: string;
  readonly staffName: string;
  readonly role: string;
  readonly authMode: "pin" | "invitation";
}

export interface StaffAppState {
  readonly session: StaffSession;
  readonly activeBranchId: string;
  readonly branches: readonly Branch[];
  readonly catalog: readonly GarmentSku[];
  readonly activeShift: StaffShift | null;
  readonly shiftHistory: readonly StaffShift[];
  readonly transfers: readonly TransferRequest[];
  readonly stocktake: StocktakeSession;
  readonly clients: readonly LoyaltyClient[];
  readonly sales: readonly SaleReceipt[];
  readonly dailyTargetEgp: number;
  readonly monthlyTargetEgp: number;
  readonly monthlyActualEgp: number;
  readonly gatewayLive: boolean;
}

