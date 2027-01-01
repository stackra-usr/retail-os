/**
 * Stackra file contract:
 * Purpose: SDUI Block for the floor KPI metric band.
 * Boundary: Block schema definition only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Block, BlockCategory } from "@stackra/experience";
import { Field } from "@stackra/validation";
import { z } from "zod";

/** Server-driven KPI band showing daily sales, target completion, low stock, and transfers. */
export class StaffKpiBandBlock extends Block({
  category: BlockCategory.Commerce,
  // oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union
  icon: "trending-up",
}) {
  @Field(z.string())
  label!: string;

  @Field(z.string())
  netSalesLabel!: string;

  @Field(z.string())
  netSalesValue!: string;

  @Field(z.number())
  netSalesTrend!: number;

  @Field(z.string())
  targetLabel!: string;

  @Field(z.string())
  targetValue!: string;

  @Field(z.string())
  lowStockLabel!: string;

  @Field(z.string())
  lowStockCount!: string;

  @Field(z.string())
  transfersLabel!: string;

  @Field(z.string())
  transfersCount!: string;
}
