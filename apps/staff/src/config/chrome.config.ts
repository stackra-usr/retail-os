/**
 * Stackra file contract:
 * Purpose: the native chrome of @retail-os/staff: the header and the tab bar. The shell reads it while the app
 *          runs, and gen copies the start values into the Expo config (ADR 0295 decision 11).
 * Boundary: values only; colours come from the brand theme, never literals.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decisions 4 and 11); ADR 0294 (decision 14).
 */
import { ChromeConfig as BaseChromeConfig } from "@stackra/navigation";

/** The native chrome of the staff app; a route may override it for its own screen. */
export class ChromeConfig extends BaseChromeConfig {}
