/**
 * Stackra file contract:
 * Purpose: React view for the `organza.action_grid` SDUI block using `@stackra/ui/react`.
 * Boundary: presentation component only.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0165; ADR 0305.
 */
import type { IconName } from "@stackra/icons/contracts";
import { Button, Card, Heading, Icon, StatusBadge, Text } from "@stackra/ui/react";
import type { ReactElement } from "react";

export function OrganzaActionGridView(props: {
  title: string;
  cards: {
    title: string;
    description: string;
    icon: string;
    href: string;
    badge?: string;
  }[];
  onNavigate?: (href: string) => void;
}): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={3}>{props.title}</Heading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {props.cards.map((card) => (
          <Card key={card.href}>
            <div className="flex h-full flex-col justify-between gap-3 p-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon name={card.icon as IconName} size="sm" />
                    <Heading level={4}>{card.title}</Heading>
                  </div>
                  {card.badge ? <StatusBadge tone="default">{card.badge}</StatusBadge> : null}
                </div>
                <Text tone="muted">{card.description}</Text>
              </div>
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => {
                    if (props.onNavigate) props.onNavigate(card.href);
                  }}
                >
                  {"Open"}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
