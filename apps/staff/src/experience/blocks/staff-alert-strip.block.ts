/**
 * Stackra file contract:
 * Purpose: SDUI Block for low-stock and operational alerts.
 * Boundary: Block schema definition only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Block, BlockCategory } from "@stackra/experience";
import { Field } from "@stackra/validation";
import { z } from "zod";

/** Server-driven alert strip highlighting low-stock replenishment needs. */
export class StaffAlertStripBlock extends Block({
  category: BlockCategory.Content,
  // oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union
  icon: "bell",
}) {
  @Field(z.string())
  title!: string;

  @Field(z.string())
  description!: string;

  @Field(z.enum(["warning", "danger", "success", "accent"]))
  tone!: "warning" | "danger" | "success" | "accent";

  @Field(z.string())
  actionLabel!: string;

  @Field(z.string())
  actionRoute!: string;
}
