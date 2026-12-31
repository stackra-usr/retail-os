/**
 * Stackra file contract:
 * Purpose: list stocktakes of the selected store, start, count and post a stocktake.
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

type StocktakeList = { stocktakes: { stocktakeId: string; storeId: string; state: string }[] };

/** Stocktake list and count workflow. */
export function Stocktakes() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<StocktakeList>(
      `/app/stocktakes?storeId=${encodeURIComponent(storeId)}`,
    );
    setRows(
      body.stocktakes.map((stocktake) => [
        stocktake.stocktakeId,
        stocktake.storeId,
        stocktake.state,
      ]),
    );
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<StocktakeList>(`/app/stocktakes?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) =>
        setRows(
          body.stocktakes.map((stocktake) => [
            stocktake.stocktakeId,
            stocktake.storeId,
            stocktake.state,
          ]),
        ),
      )
      .catch(() => setError("Select a store before opening stocktakes."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stocktakes"}</h2>
      {error ? <p role="alert">{error}</p> : null}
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
        rows={rows}
        empty="No stocktakes are listed for the selected store."
      />
    </section>
  );
}
