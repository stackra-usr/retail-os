/**
 * Stackra file contract:
 * Purpose: list promotions and whether each is active now.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type PromotionList = {
  promotions: { code: string; name: string; discountMinor: number; activeNow: boolean }[];
};

/** Documents the Promotions declaration in this file. */
export function Promotions() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<PromotionList>("/app/promotions")
      .then((body) =>
        setRows(
          body.promotions.map((promotion) => [
            promotion.code,
            promotion.name,
            String(promotion.discountMinor),
            promotion.activeNow ? "yes" : "no",
          ]),
        ),
      )
      .catch(() => setError("Promotions could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Promotions"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Promotions"
        columns={["Code", "Name", "Discount", "Active now"]}
        rows={rows}
        empty="No promotions are recorded yet."
      />
    </section>
  );
}
