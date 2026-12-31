/**
 * Stackra file contract:
 * Purpose: list stock levels of the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type StockList = { levels: { sku: string; onHand: number; version: number }[] };

/** Documents the Stock declaration in this file. */
export function Stock() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<StockList>(
          `/app/stocks?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.levels.map((level) => [level.sku, String(level.onHand), String(level.version)]),
        );
      })
      .catch(() => setError("Select a store before opening stock."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stock"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Stock"
        columns={["SKU", "On hand", "Version"]}
        rows={rows}
        empty="No stock rows are listed for the selected store."
      />
    </section>
  );
}
