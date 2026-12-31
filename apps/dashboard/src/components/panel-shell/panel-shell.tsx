/**
 * Stackra file contract:
 * Purpose: the panel shell — header, navigation and the outlet every panel page renders into (Filament-style
 *          resources, pages and widgets declared by modules).
 * Boundary: layout only; the pages come from the route folders.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14); ADR 0165 (web client stack).
 */
import { Button } from "@heroui/react";
import { NavLink, Outlet } from "react-router";

import type { PanelShellProps } from "./panel-shell-props";

const LINKS = [
  { to: "/", label: "Overview" },
  { to: "/stores", label: "Stores" },
  { to: "/catalog", label: "Catalog" },
  { to: "/stock", label: "Stock" },
  { to: "/sales", label: "Sales" },
  { to: "/customers", label: "Customers" },
  { to: "/promotions", label: "Promotions" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/purchases", label: "Purchases" },
  { to: "/transfers", label: "Transfers" },
  { to: "/stocktakes", label: "Stocktakes" },
  { to: "/shifts", label: "Shifts" },
  { to: "/reports", label: "Reports" },
  { to: "/marketplace", label: "Marketplace" },
] as const;

// shortcut: built on @heroui/react directly until @stackra/ui and @stackra/panel exist; swap the imports then.
/** Layout route of the panel: header and navigation around the current page. */
export function PanelShell({ title }: PanelShellProps) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr]">
      <a className="sr-only focus:not-sr-only" href="#panel-main">
        {"Skip to content"}
      </a>
      <header className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <h1 className="text-xl font-semibold">{title}</h1>
        </div>
        <Button size="sm" variant="ghost">
          {"Account"}
        </Button>
      </header>
      <div className="grid grid-cols-[14rem_1fr]">
        <nav aria-label="Resources" className="border-e border-border p-4">
          <ul className="grid gap-2">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className="block p-2 text-foreground aria-[current=page]:bg-default"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main id="panel-main" className="p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
