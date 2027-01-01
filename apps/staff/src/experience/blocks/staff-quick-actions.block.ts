/**
 * Stackra file contract:
 * Purpose: SDUI Block for floor quick-action buttons.
 * Boundary: Block schema definition only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Block, BlockCategory } from "@stackra/experience";
import { Field } from "@stackra/validation";
import { z } from "zod";

/** Server-driven quick actions grid for scanning, transfers, stocktakes, and client lookup. */
export class StaffQuickActionsBlock extends Block({
  category: BlockCategory.Layout,
  // oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union
  icon: "zap",
}) {
  @Field(z.string())
  scanLabel!: string;

  @Field(z.string())
  transferLabel!: string;

  @Field(z.string())
  countLabel!: string;

  @Field(z.string())
  clientLabel!: string;
}
