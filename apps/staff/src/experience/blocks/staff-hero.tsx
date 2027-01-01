/**
 * Stackra file contract:
 * Purpose: Native renderer for StaffHeroBannerBlock using @stackra/ui/native.
 * Boundary: presentation and SDUI verb dispatch only.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0302.
 */
import type { BlockProps } from "@stackra/experience/native";
import { Button, Card, Cluster, Heading, Stack, StatusBadge, Text } from "@stackra/ui/native";

import type { StaffHeroBannerBlock } from "./staff-hero.block";

export function StaffHeroBanner({
  brandTitle,
  tagline,
  branchName,
  staffName,
  shiftLabel,
  shiftTone,
  ctaLabel,
  ctaRoute,
  onEvent,
}: BlockProps<typeof StaffHeroBannerBlock>) {
  return (
    <Card className="p-4">
      <Stack gap="sm">
        <Cluster justify="between" align="center">
          <Stack gap="xs">
            <Heading level={2}>{brandTitle}</Heading>
            <Text tone="muted" type="caption">
              {tagline}
            </Text>
          </Stack>
          <StatusBadge tone={shiftTone}>{shiftLabel}</StatusBadge>
        </Cluster>
        <Cluster justify="between" align="center">
          <Stack gap="xs">
            <Text type="body">{branchName}</Text>
            <Text tone="muted" type="caption">
              {staffName}
            </Text>
          </Stack>
          <Button
            size="sm"
            variant="primary"
            startIcon="barcode"
            onPress={() => onEvent({ verb: "navigate", route: ctaRoute })}
          >
            {ctaLabel}
          </Button>
        </Cluster>
      </Stack>
    </Card>
  );
}
