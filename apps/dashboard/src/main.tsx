/**
 * Stackra file contract:
 * Purpose: browser entry of @retail-os/dashboard: builds the route tree from `src/routes/` inside the panel shell and
 *          mounts it into #root. A stand-in for the entry and route tree gen writes (ADR 0295 decision 7).
 * Boundary: mounting only; pages live in their route folders.
 * Runtime: browser
 * Governing contract: ADR 0295 (decision 7); ADR 0294 (rule R12, decision 14).
 */
import "./styles/app.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import { PanelShell } from "#src/components/panel-shell";
import { Catalog } from "#src/routes/catalog/catalog";
import { Customers } from "#src/routes/customers/customers";
import { Deliveries } from "#src/routes/deliveries/deliveries";
import { Devices } from "#src/routes/devices/devices";
import { Home } from "#src/routes/home/home";
import { Loyalties } from "#src/routes/loyalties/loyalties";
import { Marketplace } from "#src/routes/marketplace/marketplace";
import { Promotions } from "#src/routes/promotions/promotions";
import { Purchases } from "#src/routes/purchases/purchases";
import { Receipts } from "#src/routes/receipts/receipts";
import { Reports } from "#src/routes/reports/reports";
import { Sales } from "#src/routes/sales/sales";
import { Shifts } from "#src/routes/shifts/shifts";
import { Staff } from "#src/routes/staff/staff";
import { Stock } from "#src/routes/stock/stock";
import { Stocktakes } from "#src/routes/stocktakes/stocktakes";
import { Stores } from "#src/routes/stores/stores";
import { Suppliers } from "#src/routes/suppliers/suppliers";
import { Transfers } from "#src/routes/transfers/transfers";

// shortcut: authored until stackra gen writes `.stackra/entry/browser.ts` and the route tree (STA-339); then delete
// this file, and index.html with it (gen writes both).
const router = createBrowserRouter([
  {
    element: <PanelShell title="Retail OS" />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/stores", element: <Stores /> },
      { path: "/staff", element: <Staff /> },
      { path: "/devices", element: <Devices /> },
      { path: "/catalog", element: <Catalog /> },
      { path: "/stock", element: <Stock /> },
      { path: "/sales", element: <Sales /> },
      { path: "/receipts", element: <Receipts /> },
      { path: "/customers", element: <Customers /> },
      { path: "/loyalties", element: <Loyalties /> },
      { path: "/promotions", element: <Promotions /> },
      { path: "/suppliers", element: <Suppliers /> },
      { path: "/purchases", element: <Purchases /> },
      { path: "/transfers", element: <Transfers /> },
      { path: "/stocktakes", element: <Stocktakes /> },
      { path: "/shifts", element: <Shifts /> },
      { path: "/reports", element: <Reports /> },
      { path: "/deliveries", element: <Deliveries /> },
      { path: "/marketplace", element: <Marketplace /> },
    ],
  },
]);

const root = document.getElementById("root");
if (!root) throw new Error("index.html is missing #root");

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
