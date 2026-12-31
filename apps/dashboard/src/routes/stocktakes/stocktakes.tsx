/**
 * Stackra file contract:
 * Purpose: list stocktakes of the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type StocktakeList = { stocktakes: { stocktakeId: string; storeId: string; state: string }[] };

/** Documents the Stocktakes declaration in this file. */
export function Stocktakes() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<StocktakeList>(
          `/app/stocktakes?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.stocktakes.map((stocktake) => [
            stocktake.stocktakeId,
            stocktake.storeId,
            stocktake.state,
          ]),
        );
      })
      .catch(() => setError("Select a store before opening stocktakes."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stocktakes"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Stocktakes"
        columns={["Stocktake", "Store", "State"]}
        rows={rows}
        empty="No stocktakes are listed for the selected store."
      />
    </section>
  );
}
