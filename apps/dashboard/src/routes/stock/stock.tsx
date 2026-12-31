/**
 * Stackra file contract:
 * Purpose: list stock levels of the selected store and receive units.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

type StockList = { levels: { sku: string; onHand: number; version: number }[] };

/** Stock page for the selected store. */
export function Stock() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(storeId)}`);
    setRows(body.levels.map((level) => [level.sku, String(level.onHand), String(level.version)]));
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) => apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(storeId)}`))
      .then((body) =>
        setRows(
          body.levels.map((level) => [level.sku, String(level.onHand), String(level.version)]),
        ),
      )
      .catch(() => setError("Select a store before opening stock."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stock"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceForm
        title="Receive stock"
        submitLabel="Receive stock"
        fields={[
          { name: "sku", label: "SKU" },
          { name: "quantity", label: "Quantity", type: "number" },
        ]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          await apiSend("/app/stocks/receive", {
            storeId,
            sku: values.sku,
            quantity: Number(values.quantity),
          });
          await reload();
        }}
      />
      <ResourceTable
        caption="Stock"
        columns={["SKU", "On hand", "Version"]}
        rows={rows}
        empty="No stock rows are listed for the selected store."
      />
    </section>
  );
}
