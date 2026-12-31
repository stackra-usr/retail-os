/**
 * Stackra file contract:
 * Purpose: list stock transfers that touch the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type TransferList = {
  transfers: {
    transferId: string;
    fromStoreId: string;
    toStoreId: string;
    sku: string;
    quantity: number;
    state: string;
  }[];
};

/** Documents the Transfers declaration in this file. */
export function Transfers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<TransferList>(
          `/app/transfers?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.transfers.map((transfer) => [
            transfer.transferId,
            transfer.fromStoreId,
            transfer.toStoreId,
            transfer.sku,
            String(transfer.quantity),
            transfer.state,
          ]),
        );
      })
      .catch(() => setError("Select a store before opening transfers."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Transfers"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Transfers"
        columns={["Transfer", "From", "To", "SKU", "Qty", "State"]}
        rows={rows}
        empty="No transfers touch the selected store."
      />
    </section>
  );
}
