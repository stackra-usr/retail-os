/**
 * Stackra file contract:
 * Purpose: browser entry of @retail-os/dashboard: registers Organza SDUI blocks, POS resources, and KPI widgets,
 *          boots the Stackra `Container`, and mounts `OrganzaApp`.
 * Boundary: mounting and route registration only; zero raw HeroUI imports.
 * Runtime: browser
 * Governing contract: ADR 0295 (decision 7); ADR 0294; ADR 0164; ADR 0165.
 */
import "./styles/app.css";

import { ResourceFormPage } from "@stackra/panel/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";

import { OrganzaApp } from "#src/components/organza-app/organza-app";
import { OrganzaShell } from "#src/components/organza-shell/organza-shell";
import { ensurePosResourcesRegistered } from "#src/panel/ensure-pos-resources-registered.function";
import { POS_RESOURCES } from "#src/panel/pos-resources.constant";
import { ensurePosWidgetsRegistered } from "#src/panel/pos-widgets";
import { ensureSduiBlocksRegistered } from "#src/panel/sdui/ensure-sdui-blocks-registered.function";
import { Storefront } from "#src/routes/storefront/storefront";
import { Home } from "#src/routes/home/home";
import { PosResourcePage } from "#src/routes/pos-resource/pos-resource-page";
import { createDashboardContainer } from "#src/runtime/dashboard-container";

ensureSduiBlocksRegistered();
ensurePosResourcesRegistered();
ensurePosWidgetsRegistered();

const container = await createDashboardContainer();

const router = createBrowserRouter([
  {
    element: <OrganzaShell />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/storefront", element: <Storefront /> },
      ...POS_RESOURCES.flatMap((service) => {
        const listRoute = {
          path: service.path,
          element: <PosResourcePage service={service} />,
        };
        if (!service.createAction) return [listRoute];
        return [
          listRoute,
          {
            path: `${service.path}/new`,
            element: <ResourceFormPage resource={service.routes} mode="create" />,
          },
        ];
      }),
    ],
  },
]);

const root = document.getElementById("root");
if (!root) throw new Error("index.html is missing #root");

createRoot(root).render(
  <StrictMode>
    <OrganzaApp container={container} router={router} />
  </StrictMode>,
);
