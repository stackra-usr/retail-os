/**
 * Stackra file contract:
 * Purpose: `PosServiceResource` descriptor type for the 30 POS service modules and Integrations.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0305; ADR 0307.
 */
import type { ActionRef, QueryRef } from "@stackra/clients";
import type { IconName } from "@stackra/icons/contracts";
import type { ResourceRoutes } from "@stackra/panel";

export interface PosServiceResource {
  readonly slug: string;
  readonly resourceKey: string;
  readonly path: string;
  readonly group: "operations" | "merchandising" | "growth" | "supply" | "finance" | "platform";
  readonly navKey: string;
  readonly icon: IconName;
  readonly titleEn: string;
  readonly titleAr: string;
  readonly descriptionEn: string;
  readonly descriptionAr: string;
  readonly listEndpoint: string;
  readonly createEndpoint?: string | undefined;
  readonly createLabelEn?: string | undefined;
  readonly createLabelAr?: string | undefined;
  readonly createFields?:
    | readonly {
        readonly key: string;
        readonly label: string;
        readonly required?: boolean;
        readonly placeholder?: string;
        readonly defaultValue?: string;
      }[]
    | undefined;
  readonly columns: readonly {
    readonly key: string;
    readonly label: string;
    readonly isRowHeader?: boolean;
    readonly kind?: "text" | "status" | "money" | "date" | "number";
  }[];
  readonly routes: ResourceRoutes;
  readonly listQuery: QueryRef;
  readonly createAction?: ActionRef | undefined;
  readonly sduiBriefing?:
    | {
        readonly eyebrowEn: string;
        readonly eyebrowAr: string;
        readonly metrics: readonly { labelEn: string; labelAr: string; value: string }[];
      }
    | undefined;
}
