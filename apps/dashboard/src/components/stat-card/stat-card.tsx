/**
 * Stackra file contract:
 * Purpose: one live overview widget drawn as a HeroUI card.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Card } from "@heroui/react";

import type { StatCardProps } from "./stat-card-props";

/** Compact metric used on the overview page. */
export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card>
      <Card.Header>
        <Card.Description>{label}</Card.Description>
        <Card.Title>{value}</Card.Title>
      </Card.Header>
      {hint ? (
        <Card.Content>
          <Card.Description>{hint}</Card.Description>
        </Card.Content>
      ) : null}
    </Card>
  );
}
