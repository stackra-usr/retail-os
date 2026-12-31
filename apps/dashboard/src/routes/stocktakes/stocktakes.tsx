/**
 * Stackra file contract:
 * Purpose: list stocktakes of the selected store, start, count and post a stocktake.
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
import { statusChip } from "#src/functions/status-chip.function";

type StocktakeList = { stocktakes: { stocktakeId: string; storeId: string; state: string }[] };

/** Stocktake list and count workflow. */
export function Stocktakes() {
  const [stocktakes, setStocktakes] = useState<StocktakeList["stocktakes"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<StocktakeList>(
      `/app/stocktakes?storeId=${encodeURIComponent(storeId)}`,
    );
    setStocktakes(body.stocktakes);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<StocktakeList>(`/app/stocktakes?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) => setStocktakes(body.stocktakes))
      .catch(() => setError("Select a store before opening stocktakes."));
  }, []);

  return (
    <PanelPage
      title="Stocktakes"
      description="Start, count and post a stocktake for the selected store."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load stocktakes">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Start stocktake"
        submitLabel="Start stocktake"
        fields={[]}
        onSubmit={async () => {
          const storeId = await selectedStoreId();
          await apiSend("/app/stocktakes/start", { storeId });
          await reload();
        }}
      />
      <ResourceForm
        title="Count SKU"
        submitLabel="Record count"
        fields={[
          { name: "stocktakeId", label: "Stocktake id" },
          { name: "sku", label: "SKU" },
          { name: "counted", label: "Counted units", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/stocktakes/${encodeURIComponent(values.stocktakeId ?? "")}/count`,
            {
              stocktakeId: values.stocktakeId,
              sku: values.sku,
              counted: Number(values.counted),
            },
            "PUT",
          );
        }}
      />
      <ResourceForm
        title="Post stocktake"
        submitLabel="Post stocktake"
        fields={[{ name: "stocktakeId", label: "Stocktake id" }]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/stocktakes/${encodeURIComponent(values.stocktakeId ?? "")}/post`,
            {
              stocktakeId: values.stocktakeId,
            },
            "PUT",
          );
          await reload();
        }}
      />
      <ResourceTable
        caption="Stocktakes"
        columns={["Stocktake", "Store", "State"]}
        rows={stocktakes.map((stocktake) => [
          stocktake.stocktakeId,
          stocktake.storeId,
          statusChip(stocktake.state),
        ])}
        empty="No stocktakes are listed for the selected store."
      />
    </PanelPage>
  );
}
