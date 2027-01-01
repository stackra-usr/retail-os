/**
 * Stackra file contract:
 * Purpose: Typed POS client and reactive floor-staff state for Organza Staff.
 * Boundary: HTTP calls to POS endpoints with graceful offline/preview fallback; no service imports.
 * Runtime: react-native
 * Governing contract: ADR 0294.
 */
import { z } from "zod";

import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { setSessionToken } from "#src/functions/set-session-token.function";

import type { StaffAppState } from "#src/types/staff-app-state.type";

type Branch = StaffAppState["branches"][number];
type GarmentSku = StaffAppState["catalog"][number];
type BranchVariantStock = GarmentSku["variants"][number];
type StaffShift = NonNullable<StaffAppState["activeShift"]>;
type TransferRequest = StaffAppState["transfers"][number];

const pinSignInSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, "PIN must be 6 digits"),
  branchId: z.string().min(1),
});

const inviteSignInSchema = z.object({
  code: z.string().min(4),
  fullName: z.string().min(2),
  branchId: z.string().min(1),
});

const transferInputSchema = z.object({
  sku: z.string().min(1),
  fromBranchId: z.string().min(1),
  toBranchId: z.string().min(1),
  quantity: z.number().int().min(1).max(100),
});

const INITIAL_BRANCHES: readonly Branch[] = [
  { id: "br-zamalek", name: "Zamalek Flagship", nameAr: "فرع الزمالك الرئيسي", city: "Cairo", status: "open" },
  { id: "br-newcairo", name: "New Cairo Atelier", nameAr: "أتيليه القاهرة الجديدة", city: "New Cairo", status: "open" },
  { id: "br-alex", name: "Alexandria Corniche", nameAr: "فرع كورنيش الإسكندرية", city: "Alexandria", status: "open" },
];

const INITIAL_CATALOG: readonly GarmentSku[] = [
  {
    sku: "ORG-SLK-001",
    barcode: "6221004820014",
    name: "Shot-Organza Evening Gown",
    nameAr: "فستان سهرة أورجانزا حرير",
    collection: "Couture",
    priceEgp: 14_800,
    reorderAt: 3,
    variants: [
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "S", color: "Burgundy", colorHex: "#6B1E33", onHand: 2 },
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "M", color: "Burgundy", colorHex: "#6B1E33", onHand: 1 },
      { branchId: "br-newcairo", branchName: "New Cairo Atelier", size: "M", color: "Burgundy", colorHex: "#6B1E33", onHand: 5 },
      { branchId: "br-alex", branchName: "Alexandria Corniche", size: "L", color: "Ivory", colorHex: "#F7F2EA", onHand: 4 },
    ],
  },
  {
    sku: "ORG-RTW-014",
    barcode: "6221004820144",
    name: "Didone Tailored Linen Blazer",
    nameAr: "بليزر كتان مفصّل ديدون",
    collection: "Ready-to-Wear",
    priceEgp: 6450,
    reorderAt: 4,
    variants: [
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "S", color: "Ink", colorHex: "#17130F", onHand: 6 },
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "M", color: "Ivory", colorHex: "#F7F2EA", onHand: 2 },
      { branchId: "br-newcairo", branchName: "New Cairo Atelier", size: "M", color: "Ivory", colorHex: "#F7F2EA", onHand: 7 },
      { branchId: "br-alex", branchName: "Alexandria Corniche", size: "L", color: "Ink", colorHex: "#17130F", onHand: 3 },
    ],
  },
  {
    sku: "ORG-SCF-022",
    barcode: "6221004820229",
    name: "Silk Twill Atelier Scarf",
    nameAr: "وشاح حرير تويل أتيليه",
    collection: "Silk & Scarves",
    priceEgp: 2150,
    reorderAt: 5,
    variants: [
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "OS", color: "Burgundy", colorHex: "#6B1E33", onHand: 2 },
      { branchId: "br-newcairo", branchName: "New Cairo Atelier", size: "OS", color: "Burgundy", colorHex: "#6B1E33", onHand: 11 },
      { branchId: "br-alex", branchName: "Alexandria Corniche", size: "OS", color: "Champagne", colorHex: "#D4B98C", onHand: 8 },
    ],
  },
  {
    sku: "ORG-ACC-009",
    barcode: "6221004820090",
    name: "Umber Calfskin Clutch",
    nameAr: "حقيبة سهرة جلد طبيعي",
    collection: "Accessories",
    priceEgp: 4900,
    reorderAt: 3,
    variants: [
      { branchId: "br-zamalek", branchName: "Zamalek Flagship", size: "OS", color: "Umber", colorHex: "#3A2F2A", onHand: 5 },
      { branchId: "br-newcairo", branchName: "New Cairo Atelier", size: "OS", color: "Ink", colorHex: "#17130F", onHand: 1 },
      { branchId: "br-alex", branchName: "Alexandria Corniche", size: "OS", color: "Umber", colorHex: "#3A2F2A", onHand: 4 },
    ],
  },
];

let state: StaffAppState = {
  session: {
    signedIn: true,
    staffId: "stf-salma",
    staffName: "Salma Mansour",
    role: "Senior Stylist",
    authMode: "pin",
  },
  activeBranchId: "br-zamalek",
  branches: INITIAL_BRANCHES,
  catalog: INITIAL_CATALOG,
  activeShift: {
    id: "shf-20270101-01",
    storeId: "br-zamalek",
    staffName: "Salma Mansour",
    status: "open",
    openedAt: "09:00",
    openingFloatEgp: 2500,
  },
  shiftHistory: [
    {
      id: "shf-20261231-02",
      storeId: "br-zamalek",
      staffName: "Salma Mansour",
      status: "closed",
      openedAt: "Dec 31 · 10:00",
      closedAt: "18:30",
      openingFloatEgp: 2500,
    },
  ],
  transfers: [
    {
      id: "trf-104",
      sku: "ORG-SLK-001",
      garmentName: "Shot-Organza Evening Gown",
      size: "M",
      color: "Burgundy",
      fromBranchId: "br-newcairo",
      toBranchId: "br-zamalek",
      quantity: 2,
      status: "in_transit",
      createdAt: "Today · 10:15",
    },
    {
      id: "trf-103",
      sku: "ORG-SCF-022",
      garmentName: "Silk Twill Atelier Scarf",
      size: "OS",
      color: "Burgundy",
      fromBranchId: "br-newcairo",
      toBranchId: "br-zamalek",
      quantity: 4,
      status: "requested",
      createdAt: "Today · 11:05",
    },
  ],
  stocktake: {
    id: "stk-2027-w01",
    storeId: "br-zamalek",
    status: "counting",
    startedAt: "Today · 09:30",
    lines: [
      { sku: "ORG-SLK-001", garmentName: "Shot-Organza Evening Gown", size: "M", color: "Burgundy", expected: 1, counted: 1 },
      { sku: "ORG-RTW-014", garmentName: "Didone Tailored Linen Blazer", size: "S", color: "Ink", expected: 6, counted: 6 },
      { sku: "ORG-SCF-022", garmentName: "Silk Twill Atelier Scarf", size: "OS", color: "Burgundy", expected: 2, counted: 2 },
      { sku: "ORG-ACC-009", garmentName: "Umber Calfskin Clutch", size: "OS", color: "Umber", expected: 5, counted: 4 },
    ],
  },
  clients: [
    {
      id: "cli-01",
      name: "Nourhan El-Sayed",
      phone: "+20 100 482 1901",
      tier: "Atelier VIP",
      points: 1840,
      nextTierPoints: 2500,
      lifetimeSpendEgp: 94_200,
      lastVisit: "2 days ago",
      preferredSize: "M",
    },
    {
      id: "cli-02",
      name: "Farida Abdelrahman",
      phone: "+20 122 904 5120",
      tier: "Couture Gold",
      points: 920,
      nextTierPoints: 1500,
      lifetimeSpendEgp: 46_800,
      lastVisit: "Last week",
      preferredSize: "S",
    },
    {
      id: "cli-03",
      name: "Yasmine Hegazy",
      phone: "+20 111 339 8742",
      tier: "Silk Member",
      points: 340,
      nextTierPoints: 750,
      lifetimeSpendEgp: 18_500,
      lastVisit: "Today · 10:42",
      preferredSize: "L",
    },
  ],
  sales: [
    { id: "sal-901", receiptNumber: "ORG-2701-0901", totalEgp: 14_800, itemsCount: 1, collection: "Couture", createdAt: "10:42", staffName: "Salma Mansour" },
    { id: "sal-902", receiptNumber: "ORG-2701-0902", totalEgp: 8600, itemsCount: 2, collection: "Ready-to-Wear", createdAt: "11:18", staffName: "Salma Mansour" },
    { id: "sal-903", receiptNumber: "ORG-2701-0903", totalEgp: 6450, itemsCount: 1, collection: "Ready-to-Wear", createdAt: "12:05", staffName: "Salma Mansour" },
    { id: "sal-904", receiptNumber: "ORG-2701-0904", totalEgp: 4900, itemsCount: 1, collection: "Accessories", createdAt: "13:12", staffName: "Salma Mansour" },
    { id: "sal-905", receiptNumber: "ORG-2701-0905", totalEgp: 4300, itemsCount: 2, collection: "Silk & Scarves", createdAt: "13:55", staffName: "Salma Mansour" },
  ],
  dailyTargetEgp: 50_000,
  monthlyTargetEgp: 1_200_000,
  monthlyActualEgp: 842_500,
  gatewayLive: false,
};

const listeners = new Set<() => void>();

function emit(): void {
  for (const l of listeners) l();
}

function update(patch: Partial<StaffAppState>): void {
  state = { ...state, ...patch };
  emit();
}

function getStaffState(): StaffAppState {
  return state;
}

function subscribeStaffState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Subscribe to the reactive Organza Staff store. */
/** Compute active branch helper. */
function activeBranchOf(s: StaffAppState): Branch {
  const found = s.branches.find((b) => b.id === s.activeBranchId) ?? s.branches[0];
  if (!found) throw new Error("No branches configured");
  return found;
}

/** Compute low-stock variants for the active branch. */
function lowStockForBranch(s: StaffAppState): { garment: GarmentSku; variant: BranchVariantStock }[] {
  const results: { garment: GarmentSku; variant: BranchVariantStock }[] = [];
  for (const garment of s.catalog) {
    for (const variant of garment.variants) {
      if (variant.branchId === s.activeBranchId && variant.onHand <= garment.reorderAt) {
        results.push({ garment, variant });
      }
    }
  }
  return results;
}

/** Try syncing stores from the live POS gateway without blocking UI. */
async function syncWithGateway(): Promise<void> {
  try {
    const res = await apiGet<{ stores?: { id: string; name: string; status: string }[] }>("/app/stores");
    if (res.stores && res.stores.length > 0) {
      update({
        gatewayLive: true,
        branches: res.stores.map((st) => ({
          id: st.id,
          name: st.name,
          nameAr: st.name,
          city: "Boutique",
          status: st.status === "closed" ? "closed" : "open",
        })),
      });
    }
  } catch {
    update({ gatewayLive: false });
  }
}

async function signInWithPin(pin: string, branchId: string): Promise<{ ok: boolean; error?: string }> {
  const parsed = pinSignInSchema.safeParse({ pin, branchId });
  if (!parsed.success) return { ok: false, error: "invalid_pin" };
  try {
    const res = await apiSend<{ token?: string; staffName?: string }>("/app/devices/floor-handheld/switch", {
      method: "PUT",
      body: { pin, storeId: branchId },
    });
    if (res.token) setSessionToken(res.token);
  } catch {
    // Offline / preview session continues cleanly
  }
  update({
    activeBranchId: branchId,
    session: {
      signedIn: true,
      staffId: "stf-salma",
      staffName: "Salma Mansour",
      role: "Senior Stylist",
      authMode: "pin",
    },
  });
  return { ok: true };
}

async function acceptInvitationSignIn(
  code: string,
  fullName: string,
  branchId: string,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = inviteSignInSchema.safeParse({ code: code.trim(), fullName: fullName.trim(), branchId });
  if (!parsed.success) return { ok: false, error: "invalid_invite" };
  try {
    const res = await apiSend<{ token?: string }>("/app/invitations/accept", {
      body: { token: parsed.data.code, name: parsed.data.fullName },
    });
    if (res.token) setSessionToken(res.token);
  } catch {
    // Preview fallback
  }
  update({
    activeBranchId: branchId,
    session: {
      signedIn: true,
      staffId: `stf-${Date.now()}`,
      staffName: parsed.data.fullName,
      role: "Floor Associate",
      authMode: "invitation",
    },
  });
  return { ok: true };
}

function lockSession(): void {
  setSessionToken("");
  update({
    session: { ...state.session, signedIn: false },
  });
}

async function selectActiveBranch(branchId: string): Promise<void> {
  update({ activeBranchId: branchId });
  try {
    await apiSend(`/app/stores/${encodeURIComponent(branchId)}/select`, { method: "PUT", body: {} });
  } catch {
    // Keep optimistic local switch
  }
}

async function clockInShift(openingFloatEgp: number): Promise<void> {
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const nextShift: StaffShift = {
    id: `shf-${Date.now()}`,
    storeId: state.activeBranchId,
    staffName: state.session.staffName,
    status: "open",
    openedAt: hhmm,
    openingFloatEgp,
  };
  update({ activeShift: nextShift });
  try {
    await apiSend("/app/shifts/open", {
      body: { storeId: state.activeBranchId, deviceId: "floor-handheld", openingFloatMinor: openingFloatEgp * 100 },
    });
  } catch {
    // Optimistic shift stays open
  }
}

async function clockOutShift(): Promise<void> {
  const current = state.activeShift;
  if (!current) return;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const closed: StaffShift = { ...current, status: "closed", closedAt: hhmm };
  update({
    activeShift: null,
    shiftHistory: [closed, ...state.shiftHistory],
  });
  try {
    await apiSend(`/app/shifts/${encodeURIComponent(current.id)}/close`, { method: "PUT", body: {} });
  } catch {
    // Optimistic close
  }
}

async function createTransferRequest(input: {
  sku: string;
  fromBranchId: string;
  toBranchId: string;
  quantity: number;
}): Promise<{ ok: boolean }> {
  const parsed = transferInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const garment = state.catalog.find((g) => g.sku === parsed.data.sku);
  const sampleVariant = garment?.variants[0];
  const created: TransferRequest = {
    id: `trf-${Math.floor(105 + Math.random() * 890)}`,
    sku: parsed.data.sku,
    garmentName: garment?.name ?? parsed.data.sku,
    size: sampleVariant?.size ?? "M",
    color: sampleVariant?.color ?? "Burgundy",
    fromBranchId: parsed.data.fromBranchId,
    toBranchId: parsed.data.toBranchId,
    quantity: parsed.data.quantity,
    status: "requested",
    createdAt: "Just now",
  };
  update({ transfers: [created, ...state.transfers] });
  try {
    await apiSend("/app/transfers", {
      body: {
        fromStoreId: parsed.data.fromBranchId,
        toStoreId: parsed.data.toBranchId,
        sku: parsed.data.sku,
        quantity: parsed.data.quantity,
      },
    });
  } catch {
    // Keep optimistic transfer
  }
  return { ok: true };
}

function updateStocktakeCount(sku: string, counted: number): void {
  const safeCount = Math.max(0, Math.round(counted));
  update({
    stocktake: {
      ...state.stocktake,
      status: "counting",
      lines: state.stocktake.lines.map((line) => (line.sku === sku ? { ...line, counted: safeCount } : line)),
    },
  });
}

async function postActiveStocktake(): Promise<void> {
  const current = state.stocktake;
  update({ stocktake: { ...current, status: "posted" } });
  try {
    await apiSend(`/app/stocktakes/${encodeURIComponent(current.id)}/post`, { method: "PUT", body: {} });
  } catch {
    // Optimistic post
  }
}

async function adjustClientLoyalty(clientId: string, delta: number): Promise<void> {
  update({
    clients: state.clients.map((c) =>
      c.id === clientId ? { ...c, points: Math.max(0, c.points + delta) } : c,
    ),
  });
  try {
    const endpoint = delta >= 0 ? "/app/loyalties/earn" : "/app/loyalties/redeem";
    await apiSend(endpoint, { body: { customerId: clientId, points: Math.abs(delta) } });
  } catch {
    // Keep optimistic points
  }
}

function findGarmentByCode(query: string): GarmentSku | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    state.catalog.find(
      (g) =>
        g.barcode.toLowerCase() === q ||
        g.sku.toLowerCase() === q ||
        g.name.toLowerCase().includes(q),
    ) ?? null
  );
}

/** Unified Organza Staff reactive store and POS gateway actions. */
export const staffStore = {
  pinSignInSchema,
  inviteSignInSchema,
  transferInputSchema,
  getStaffState,
  subscribeStaffState,
  activeBranchOf,
  lowStockForBranch,
  syncWithGateway,
  signInWithPin,
  acceptInvitationSignIn,
  lockSession,
  selectActiveBranch,
  clockInShift,
  clockOutShift,
  createTransferRequest,
  updateStocktakeCount,
  postActiveStocktake,
  adjustClientLoyalty,
  findGarmentByCode,
};
