/**
 * Stackra file contract:
 * Purpose: list sales of the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type SaleList = {
  sales: {
    saleId: string;
    receiptId: string;
    totalMinor: number;
    taxMinor: number;
    discountMinor: number;
    state: string;
  }[];
};

/** Documents the Sales declaration in this file. */
export function Sales() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<SaleList>(
          `/app/sales?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.sales.map((sale) => [
            sale.saleId,
            sale.receiptId,
            String(sale.totalMinor),
            String(sale.taxMinor),
            String(sale.discountMinor ?? 0),
            sale.state,
          ]),
        );
      })
      .catch(() => setError("Select a store before opening sales."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Sales"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Sales"
        columns={["Sale", "Receipt", "Total", "Tax", "Discount", "State"]}
        rows={rows}
        empty="No sales are posted for the selected store."
      />
    </section>
  );
}
