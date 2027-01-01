/**
 * Stackra file contract:
 * Purpose: React view for the `organza.property_panel` SDUI block using `@stackra/ui/react`.
 * Boundary: presentation component only.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0165; ADR 0305.
 */
import { Card, Heading, PropertyList, Separator, Text } from "@stackra/ui/react";
import type { ReactElement } from "react";

export function OrganzaPropertyPanelView(props: {
  title: string;
  subtitle?: string;
  items: { label: string; value: string }[];
}): ReactElement {
  return (
    <Card>
      <div className="flex flex-col gap-3 p-5">
        <div>
          <Heading level={3}>{props.title}</Heading>
          {props.subtitle ? <Text tone="muted">{props.subtitle}</Text> : null}
        </div>
        <Separator />
        <PropertyList
          items={props.items.map((item, idx) => ({
            id: `prop-${idx}`,
            label: item.label,
            value: item.value,
          }))}
        />
      </div>
    </Card>
  );
}
