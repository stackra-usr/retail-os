/**
 * Stackra file contract:
 * Purpose: browser entrypoint of @retail-os/till renderer — mounts CustomerDisplayApp on
 *          `?view=customer-display` or the Organza Till App otherwise.
 * Boundary: browser bootstrap only.
 * Runtime: browser
 * Governing contract: ADR 0295; ADR 0339
 */
import "./styles/app.css";

import { Locale } from "@stackra/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "#src/renderer/app";
import { CustomerDisplayApp } from "#src/renderer/components/customer-display-app";
import { tillCatalog } from "#src/renderer/data/fashion-catalog";
import type { tillState } from "#src/renderer/types/till-state";

const params = new URLSearchParams(window.location.search);
const isCustomerDisplay = params.get("view") === "customer-display";
const demoSignedIn = params.get("demo") === "signed-in";
const initialTab = (params.get("tab") as (typeof tillState._types)["TillTab"] | null) ?? "register";
const initialLocale = params.get("lang") === "ar" ? Locale.Ar : Locale.En;

const root = document.getElementById("root");
if (!root) throw new Error("index.html is missing #root");

createRoot(root).render(
  <StrictMode>
    {isCustomerDisplay ? (
      <CustomerDisplayApp />
    ) : (
      <App
        initialCashier={demoSignedIn ? tillCatalog.staffRoster[0] : null}
        initialTab={initialTab}
        initialLocale={initialLocale}
      />
    )}
  </StrictMode>,
);
