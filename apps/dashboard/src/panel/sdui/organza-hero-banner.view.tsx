/**
 * Stackra file contract:
 * Purpose: React view for the `organza.hero_banner` SDUI block using `@stackra/ui/react`.
 * Boundary: presentation component only.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0165; ADR 0305.
 */
import { Button, Card, Heading, StatusBadge, Text } from "@stackra/ui/react";
import type { ReactElement } from "react";

export function OrganzaHeroBannerView(props: {
  eyebrow: string;
  title: string;
  summary: string;
  statusLabel?: string;
  statusTone?: "accent" | "danger" | "default" | "success" | "warning";
  actionLabel?: string;
  actionHref?: string;
  onNavigate?: (href: string) => void;
}): ReactElement {
  const { actionHref, onNavigate } = props;
  return (
    <Card>
      <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Text tone="muted" className="text-xs uppercase tracking-widest">
              {props.eyebrow}
            </Text>
            {props.statusLabel ? (
              <StatusBadge tone={props.statusTone ?? "accent"}>{props.statusLabel}</StatusBadge>
            ) : null}
          </div>
          <Heading level={2}>{props.title}</Heading>
          <Text tone="muted">{props.summary}</Text>
        </div>
        {props.actionLabel && actionHref ? (
          <Button
            variant="primary"
            onPress={() => {
              if (onNavigate) onNavigate(actionHref);
            }}
          >
            {props.actionLabel}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
