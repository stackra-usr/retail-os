/**
 * Stackra file contract:
 * Purpose: IconRegistry supplied to @stackra/icons/react's IconRegistryProvider for the Organza Till,
 *          working around the broken @stackra/icons@0.37.1 react-lucide-registry.mjs bundle under Vite 8.
 * Boundary: browser only; pure SVG stroke icons.
 * Runtime: browser
 * Governing contract: ADR 0305 (rule 10)
 */
import type { IconRegistry } from "@stackra/icons/contracts";
import { createElement, type ReactElement } from "react";

interface SvgIconProps {
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly className?: string;
}

const makeIcon = (d: string) =>
  function TillSvgIcon({ size = 16, strokeWidth = 1.75, className }: SvgIconProps): ReactElement {
    return createElement(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
        "aria-hidden": true,
      },
      createElement("path", { d }),
    );
  };

const PATHS: Record<string, string> = {
  search: "M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
  languages: "M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6",
  sun: "M12 4V2M12 22v-2M4.93 4.93L3.51 3.51M20.49 20.49l-1.42-1.42M2 12h2M20 12h2M4.93 19.07l-1.42 1.42M20.49 3.51l-1.42 1.42M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z",
  check: "M20 6L9 17l-5-5",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  "credit-card": "M2 7h20v12H2zM2 11h20",
  printer:
    "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82ZM7 7h.01",
  "scan-barcode":
    "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M15 8v8M18 8v8",
  inbox:
    "M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z",
  scale: "M12 3v18M5 7h14M3 14l2-7 2 7a2 2 0 0 1-4 0ZM17 14l2-7 2 7a2 2 0 0 1-4 0Z",
  monitor: "M2 4h20v12H2zM8 20h8M12 16v4",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  activity: "M22 12h-4l-3 9L9 3l-3 9H2",
  "cloud-upload": "M16 16l-4-4-4 4M12 12v9M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3",
  "refresh-cw":
    "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  "rotate-ccw": "M1 4v6h6M3.51 15a9 9 0 1 0 2.13-9.36L1 10",
  repeat: "M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3",
  undo: "M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13",
  play: "M5 3l14 9-14 9V3z",
  banknote: "M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  sparkles: "M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 16v-4M12 8h.01",
  x: "M18 6L6 18M6 6l12 12",
  "chevron-down": "M6 9l6 6 6-6",
  "chevron-right": "M9 18l6-6-6-6",
  "alert-circle": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 8v4M12 16h.01",
};

const entries: Record<string, ReturnType<typeof makeIcon>> = {};
for (const [name, d] of Object.entries(PATHS)) {
  entries[name] = makeIcon(d);
}

/** Till icon registry for @stackra/icons/react IconRegistryProvider. */
export const TILL_ICON_REGISTRY = new Proxy(entries, {
  get(target, prop: string) {
    return target[prop] ?? target.info;
  },
}) as unknown as IconRegistry;
