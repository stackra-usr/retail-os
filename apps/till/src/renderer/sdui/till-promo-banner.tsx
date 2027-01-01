/**
 * Stackra file contract:
 * Purpose: SDUI promotional banner component rendered by @stackra/experience's DocumentRenderer.
 * Boundary: browser only; pure @stackra/ui/react presentation.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0305 (rule 10)
 */
import { Badge, Button, Card, Cluster, Stack, Text } from "@stackra/ui/react";
import type { ReactElement } from "react";

interface PromoBannerProps {
  readonly badge: string;
  readonly headline: string;
  readonly detail: string;
  readonly promoCode: string;
  readonly ctaLabel: string;
  readonly onAction?: (event: {
    readonly verb: "action";
    readonly key: string;
    readonly input?: unknown;
  }) => void;
}

/** Renders a server-driven seasonal campaign banner inside the Organza Till. */
export function TillPromoBanner(props: PromoBannerProps): ReactElement {
  return (
    <Card variant="secondary" className="border border-accent/25">
      <div className="p-3">
        <Cluster justify="between" align="center" gap="sm">
          <Stack gap="xs">
            <Cluster gap="xs" align="center">
              <Badge tone="accent" variant="soft">
                {props.badge}
              </Badge>
              <Text type="small" className="font-semibold">
                {props.headline}
              </Text>
            </Cluster>
            <Text type="caption" tone="muted">
              {props.detail}
            </Text>
          </Stack>
          <Button
            size="sm"
            variant="secondary"
            onPress={() =>
              props.onAction?.({
                verb: "action",
                key: "apply_promo",
                input: { code: props.promoCode },
              })
            }
          >
            {props.ctaLabel}
          </Button>
        </Cluster>
      </div>
    </Card>
  );
}
