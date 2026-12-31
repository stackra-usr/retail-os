/**
 * Stackra file contract:
 * Purpose: list purchase orders of the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type PurchaseList = {
  orders: {
    orderId: string;
    sku: string;
    ordered: number;
    received: number;
    state: string;
  }[];
};

/** Documents the Purchases declaration in this file. */
export function Purchases() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<PurchaseList>(
          `/app/purchases?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.orders.map((order) => [
            order.orderId,
            order.sku,
            String(order.ordered),
            String(order.received),
            order.state,
          ]),
        );
      })
      .catch(() => setError("Select a store before opening purchases."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Purchases"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Purchases"
        columns={["Order", "SKU", "Ordered", "Received", "State"]}
        rows={rows}
        empty="No purchase orders are listed for the selected store."
      />
    </section>
  );
}
