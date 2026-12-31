/**
 * Stackra file contract:
 * Purpose: the Customers tab icon name, held as a constant so the route does not write a raw icon literal.
 * Boundary: icon name only.
 * Runtime: react-native
 * Governing contract: ADR 0322; ADR 0309
 */
import type { IconName } from "@stackra/icons/contracts";

/** Customers tab icon. */
export const USERS_ICON: { icon: IconName } = { icon: "users" };
