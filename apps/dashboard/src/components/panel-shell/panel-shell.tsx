/**
 * Stackra file contract:
 * Purpose: the panel shell — header, navigation and the outlet every panel page renders into (Filament-style
 *          resources, pages and widgets declared by modules).
 * Boundary: layout only; the pages come from the route folders.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14); ADR 0165 (web client stack).
 */
import { Button, Chip, Separator } from "@heroui/react";
import { Outlet, useLocation, useNavigate } from "react-router";

import type { PanelShellProps } from "./panel-shell-props";

const LINKS = [
  { to: "/", label: "Overview" },
  { to: "/stores", label: "Stores" },
  { to: "/staff", label: "Staff" },
  { to: "/devices", label: "Devices" },
  { to: "/catalog", label: "Catalog" },
  { to: "/stock", label: "Stock" },
  { to: "/sales", label: "Sales" },
  { to: "/receipts", label: "Receipts" },
  { to: "/customers", label: "Customers" },
  { to: "/loyalties", label: "Loyalty" },
  { to: "/promotions", label: "Promotions" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/purchases", label: "Purchases" },
  { to: "/transfers", label: "Transfers" },
  { to: "/stocktakes", label: "Stocktakes" },
  { to: "/shifts", label: "Shifts" },
  { to: "/reports", label: "Reports" },
  { to: "/deliveries", label: "Deliveries" },
  { to: "/marketplace", label: "Marketplace" },
] as const;

// shortcut: built on @heroui/react directly until @stackra/ui and @stackra/panel exist; swap the imports then.
/** Layout route of the panel: header and navigation around the current page. */
export function PanelShell({ title }: PanelShellProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-background text-foreground">
      <a className="sr-only focus:not-sr-only" href="#panel-main">
        {"Skip to content"}
      </a>
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <h1 className="text-xl font-semibold">{title}</h1>
          <Chip size="sm" color="accent">
            <Chip.Label>{"Merchant panel"}</Chip.Label>
          </Chip>
        </div>
        <Button size="sm" variant="ghost">
          {"Account"}
        </Button>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-[16rem_1fr]">
        <nav aria-label="Resources" className="border-e border-border p-3">
          <ul className="grid gap-1">
            {LINKS.map((link) => {
              const isActive =
                link.to === "/" ? location.pathname === "/" : location.pathname === link.to;
              return (
                <li key={link.to}>
                  <Button
                    fullWidth
                    size="sm"
                    variant={isActive ? "secondary" : "ghost"}
                    className="justify-start"
                    {...(isActive ? { "aria-current": "page" as const } : {})}
                    onPress={() => {
                      void navigate(link.to);
                    }}
                  >
                    {link.label}
                  </Button>
                </li>
              );
            })}
          </ul>
          <Separator className="my-3" />
          <p className="px-2 text-xs text-muted">
            {"Local identity stand-in. Hosted ZITADEL stays deferred."}
          </p>
        </nav>
        <main id="panel-main" className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
