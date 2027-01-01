/**
 * Stackra file contract:
 * Purpose: React view for the `organza.notice_banner` SDUI block using `@stackra/ui/react`.
 * Boundary: presentation component only.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0165; ADR 0305.
 */
import { Alert } from "@stackra/ui/react";
import type { ReactElement } from "react";

export function OrganzaNoticeBannerView(props: {
  tone: "accent" | "success" | "warning" | "danger";
  title: string;
  description: string;
}): ReactElement {
  return <Alert tone={props.tone} title={props.title} description={props.description} />;
}
