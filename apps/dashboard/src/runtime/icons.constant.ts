/**
 * Stackra file contract:
 * Purpose: typed icon name constants for the Organza dashboard (stand-in for generated `#stackra/icons`).
 * Boundary: frozen icon name constants only.
 * Runtime: isomorphic
 * Governing contract: ADR 0305; ADR 0322 (owner decision R-56).
 */
import type { IconName } from "@stackra/icons/contracts";

/** Typed icon constants used across navigation, widgets, and SDUI blocks. */
export const Icons = Object.freeze({
  Activity: "activity",
  ArrowLeftRight: "arrow-left-right",
  Award: "award",
  Building: "building",
  ChartBar: "chart-bar",
  ClipboardCheck: "clipboard-check",
  ClipboardList: "clipboard-list",
  Clock: "clock",
  CreditCard: "credit-card",
  DollarSign: "dollar-sign",
  FileText: "file-text",
  Globe: "globe",
  Info: "info",
  Key: "key",
  Landmark: "landmark",
  Layers: "layers",
  LayoutDashboard: "layout-dashboard",
  Lock: "lock",
  Menu: "menu",
  Moon: "moon",
  Package: "package",
  Percent: "percent",
  Receipt: "receipt",
  RefreshCw: "refresh-cw",
  RotateCcw: "rotate-ccw",
  Scale: "scale",
  Shield: "shield",
  ShieldCheck: "shield-check",
  ShoppingBag: "shopping-bag",
  ShoppingCart: "shopping-cart",
  Smartphone: "smartphone",
  Sparkles: "sparkles",
  Store: "store",
  Sun: "sun",
  Tag: "tag",
  Truck: "truck",
  UserCheck: "user-check",
  Users: "users",
  Wallet: "wallet",
} as const satisfies Record<string, IconName>);
