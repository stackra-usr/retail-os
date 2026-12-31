/**
 * Stackra file contract:
 * Purpose: the heading and body frame shared by every merchant panel page.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Typography } from "@heroui/react";

import type { PanelPageProps } from "./panel-page-props";

/** Filament-style page frame: heading, optional description and the resource body. */
export function PanelPage({ title, description, children }: PanelPageProps) {
  return (
    <section className="grid gap-6">
      <header className="grid gap-1">
        <Typography.Heading level={2}>{title}</Typography.Heading>
        {description ? (
          <Typography.Paragraph color="muted">{description}</Typography.Paragraph>
        ) : null}
      </header>
      {children}
    </section>
  );
}
