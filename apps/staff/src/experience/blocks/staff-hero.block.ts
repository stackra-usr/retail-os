/**
 * Stackra file contract:
 * Purpose: SDUI Block for the Organza Staff hero banner.
 * Boundary: Block schema definition only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Block, BlockCategory } from "@stackra/experience";
import { Field } from "@stackra/validation";
import { z } from "zod";

/** Server-driven hero banner block displaying boutique, staff identity, and shift status. */
export class StaffHeroBannerBlock extends Block({
  category: BlockCategory.Marketing,
  // oxlint-disable-next-line stackra/no-raw-key-literal -- @stackra/icons 0.37.1 exports IconName as a string union
  icon: "store",
}) {
  @Field(z.string())
  brandTitle!: string;

  @Field(z.string())
  tagline!: string;

  @Field(z.string())
  branchName!: string;

  @Field(z.string())
  staffName!: string;

  @Field(z.string())
  shiftLabel!: string;

  @Field(z.enum(["success", "warning", "accent"]))
  shiftTone!: "success" | "warning" | "accent";

  @Field(z.string())
  ctaLabel!: string;

  @Field(z.string())
  ctaRoute!: string;
}
