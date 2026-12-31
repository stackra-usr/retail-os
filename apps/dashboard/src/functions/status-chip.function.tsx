/**
 * Stackra file contract:
 * Purpose: map a resource state string onto a HeroUI chip colour.
 * Boundary: presentation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Chip } from "@heroui/react";

const SUCCESS = new Set(["open", "active", "posted", "approved", "granted", "enrolled", "yes"]);
const WARNING = new Set(["pending", "counting", "unknown", "closed"]);
const DANGER = new Set(["revoked", "refused", "denied", "no"]);

/**
 * Render a short state as a coloured chip so tables stay scannable.
 *
 * Unknown states keep the default chip so a new server value still displays.
 */
export function statusChip(value: string) {
  const key = value.toLowerCase();
  const color = SUCCESS.has(key)
    ? "success"
    : WARNING.has(key)
      ? "warning"
      : DANGER.has(key)
        ? "danger"
        : "default";
  return (
    <Chip color={color} size="sm">
      <Chip.Label>{value}</Chip.Label>
    </Chip>
  );
}
