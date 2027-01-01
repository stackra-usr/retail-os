/**
 * Stackra file contract:
 * Purpose: Route declaration for staff sign-in (PIN / invitation).
 * Boundary: path declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294.
 */
import { Route } from "@stackra/navigation";

export class SignInRoute extends Route({ path: "/sign-in" }) {}
