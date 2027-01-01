/**
 * Stackra file contract:
 * Purpose: second-screen Customer Display app listening to @stackra/peripherals' BroadcastChannel
 *          via listenCustomerDisplay and rendering live line items and totals with @stackra/ui/react.
 * Boundary: browser only; loaded on the external Electron window or `?view=customer-display`.
 * Runtime: browser
 * Governing contract: ADR 0339; ADR 0305 (rule 10)
 */
import type { Container } from "@stackra/container";
import { ContainerProvider } from "@stackra/container/react";
import { I18nConfig, Locale, NumberingSystem } from "@stackra/i18n";
import { I18nProvider } from "@stackra/i18n/react";
import { IconRegistryProvider } from "@stackra/icons/react";
import { listenCustomerDisplay } from "@stackra/peripherals";
import type { CustomerDisplayView } from "@stackra/peripherals/contracts";
import {
  Badge,
  Card,
  Cluster,
  DesignSystemProvider,
  Heading,
  KioskSurface,
  Separator,
  Stack,
  Surface,
  Text,
} from "@stackra/ui/react";
import { useEffect, useMemo, useState, type ReactElement } from "react";

import organzaEnLight from "#src/renderer/assets/brand/organza-horizontal-en-light.svg";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";
import { TILL_ICON_REGISTRY } from "#src/renderer/icons/till-icon-registry";

const IDLE_VIEW: CustomerDisplayView = {
  lines: [],
  total: null,
  message: "Welcome to Organza · Know every piece.",
};

function createDisplayContainer(): Container {
  const i18nConfig = {
    defaultLocale: Locale.En,
    locales: [Locale.En, Locale.Ar],
    rtl: [Locale.Ar],
    fallback: Locale.En,
    numerals: NumberingSystem.Latn,
    scopeChoosesNumerals: false,
    cookieName: "organza_locale",
    formats: {
      [Locale.En]: {},
      [Locale.Ar]: {},
    },
  };
  return {
    has(token: unknown) {
      return token === I18nConfig;
    },
    get(token: unknown) {
      if (token === I18nConfig) return i18nConfig;
      throw new Error(`Unbound token in customer display container: ${String(token)}`);
    },
  } as unknown as Container;
}

/** Customer-facing second screen for the Organza Till. */
export function CustomerDisplayApp(): ReactElement {
  const m = TILL_MESSAGES.en;
  const container = useMemo(() => createDisplayContainer(), []);
  const [view, setView] = useState<CustomerDisplayView>(IDLE_VIEW);

  useEffect(() => {
    const stop = listenCustomerDisplay((nextView) => {
      setView(nextView ?? IDLE_VIEW);
    });
    return stop;
  }, []);

  return (
    <DesignSystemProvider colorScheme="light">
      <ContainerProvider container={container}>
        <I18nProvider locale={Locale.En} messages={TILL_MESSAGES}>
          <IconRegistryProvider registry={TILL_ICON_REGISTRY}>
            <KioskSurface idleTimeoutMs={600_000} onIdle={() => setView(IDLE_VIEW)}>
              <Surface className="min-h-screen w-full bg-background flex flex-col justify-between p-8">
                <Cluster justify="between" align="center">
                  <img src={organzaEnLight} alt={m.brand.name} className="h-9 w-auto" />
                  <Badge tone="accent" variant="soft">
                    {m.brand.customerDisplay}
                  </Badge>
                </Cluster>

                {view.lines.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Stack gap="sm" className="text-center items-center max-w-lg">
                      <Heading level={1} className="organza-display text-4xl">
                        {view.message ?? m.customer.welcome}
                      </Heading>
                      {view.total && (
                        <Badge tone="accent" variant="soft" className="text-xl px-4 py-2">
                          {view.total}
                        </Badge>
                      )}
                      <Text tone="muted">{m.customer.subtitle}</Text>
                    </Stack>
                  </div>
                ) : (
                  <Card className="my-6 flex-1 border border-default">
                    <div className="p-6 flex flex-col h-full justify-between">
                      <Stack gap="sm">
                        {view.lines.map((line) => (
                          <Cluster
                            key={`${line.label}-${line.amount}`}
                            justify="between"
                            align="center"
                            className="py-2 border-b border-default/60"
                          >
                            <Text className="text-lg font-medium">{line.label}</Text>
                            <Text className="text-lg font-semibold">{line.amount}</Text>
                          </Cluster>
                        ))}
                      </Stack>
                      <Stack gap="sm" className="pt-4">
                        <Separator />
                        <Cluster justify="between" align="center">
                          <Heading level={2} className="organza-display text-3xl">
                            {m.customer.totalDue}
                          </Heading>
                          <Heading level={2} className="text-3xl">
                            {view.total ?? "—"}
                          </Heading>
                        </Cluster>
                        {view.message && (
                          <Text tone="muted" type="small">
                            {view.message}
                          </Text>
                        )}
                      </Stack>
                    </div>
                  </Card>
                )}

                <Cluster justify="between" align="center">
                  <Text type="caption" tone="muted">
                    {m.customer.flagship}
                  </Text>
                  <Text type="caption" tone="muted">
                    {m.customer.poweredBy}
                  </Text>
                </Cluster>
              </Surface>
            </KioskSurface>
          </IconRegistryProvider>
        </I18nProvider>
      </ContainerProvider>
    </DesignSystemProvider>
  );
}
