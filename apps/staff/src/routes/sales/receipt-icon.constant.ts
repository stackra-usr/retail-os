/**
 * Stackra file contract:
 * Purpose: the Sales tab icon name, held as a constant so the route does not write a raw icon literal.
 * Boundary: icon name only.
 * Runtime: react-native
 * Governing contract: ADR 0322; ADR 0309
 */
import type { IconName } from "@stackra/icons/contracts";

/** Sales tab icon. */
export const RECEIPT_ICON: { icon: IconName } = { icon: "receipt" };
