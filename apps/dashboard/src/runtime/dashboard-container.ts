/**
 * Stackra file contract:
 * Purpose: builds the browser `Container` for @retail-os/dashboard.
 * Boundary: container wiring only; no React components.
 * Runtime: browser
 * Governing contract: ADR 0294; ADR 0260; ADR 0110; ADR 0080.
 */
import { ClientSession, ClientTransport } from "@stackra/clients/contracts";
import { Container, type Token } from "@stackra/container";
import { Renderer } from "@stackra/experience/contracts";
import { ReactRendererDriver } from "@stackra/experience/react";
import { I18nConfig, Locale } from "@stackra/i18n";
import { QueryConfig, ServerStateCache } from "@stackra/query";

import { RetailOsSession } from "#src/runtime/retail-os-session";
import { RetailOsTransportDriver } from "#src/runtime/retail-os-transport.driver";

class DashboardI18nConfig extends I18nConfig {
  override locales: Locale[] = [Locale.En, Locale.Ar];

  override fallbacks: Record<string, Locale[]> = { ar: [Locale.En] };
}

class DashboardQueryConfig extends QueryConfig {
  override staleTimeSeconds = 15;

  override retry = 0;

  override refetchOnFocus = false;
}

const NOOP_REALTIME = { subscribe: () => () => undefined };
const NOOP_OFFLINE_LOCK = { onWipe: () => () => undefined };

/** Build a configured Stackra `Container` for the dashboard (or tests). */
export async function createDashboardContainer(): Promise<Container> {
  const i18nConfig = new DashboardI18nConfig();
  const queryConfig = new DashboardQueryConfig();
  const cache = new ServerStateCache(
    queryConfig,
    NOOP_REALTIME as unknown as ConstructorParameters<typeof ServerStateCache>[1],
    NOOP_OFFLINE_LOCK as unknown as ConstructorParameters<typeof ServerStateCache>[2],
  );
  const session = new RetailOsSession();
  const transport = new RetailOsTransportDriver(session);
  const renderer = new ReactRendererDriver();

  const overrides = new Map<Token, object>([
    [I18nConfig, i18nConfig],
    [QueryConfig, queryConfig],
    [ServerStateCache, cache],
    [ClientSession, session],
    [ClientTransport, transport],
    [Renderer, renderer],
  ]);

  return Container.create([], { overrides });
}
