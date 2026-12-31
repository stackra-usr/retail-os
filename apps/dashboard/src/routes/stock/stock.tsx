/**
 * Stackra file contract:
 * Purpose: list stock levels of the selected store and receive units.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

type StockList = { levels: { sku: string; onHand: number; version: number }[] };

/** Stock page for the selected store. */
export function Stock() {
  const [levels, setLevels] = useState<StockList["levels"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(storeId)}`);
    setLevels(body.levels);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) => apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(storeId)}`))
      .then((body) => setLevels(body.levels))
      .catch(() => setError("Select a store before opening stock."));
  }, []);

  return (
    <PanelPage title="Stock" description="On-hand units and receiving for the selected store.">
      {error ? (
        <PanelAlert status="danger" title="Could not load stock">
          {error}
        </PanelAlert>
      ) : null}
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
        rows={levels.map((level) => [level.sku, String(level.onHand), String(level.version)])}
        empty="No stock rows are listed for the selected store."
      />
    </PanelPage>
  );
}
