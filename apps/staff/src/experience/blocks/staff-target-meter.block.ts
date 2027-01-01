/**
 * Stackra file contract:
 * Purpose: SDUI Block for the daily boutique sales target meter.
 * Boundary: Block schema definition only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Block, BlockCategory } from "@stackra/experience";
import { Field } from "@stackra/validation";
import { z } from "zod";

/** Server-driven daily target progress meter rendered with MoneyValue and ProgressBar. */
export class StaffTargetMeterBlock extends Block({
  category: BlockCategory.Commerce,
  // oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union
  icon: "gauge",
}) {
  @Field(z.string())
  title!: string;

  @Field(z.number())
  actualEgp!: number;

  @Field(z.number())
  targetEgp!: number;
}
