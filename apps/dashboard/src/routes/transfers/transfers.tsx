/**
 * Stackra file contract:
 * Purpose: list stock transfers that touch the selected store and post a transfer.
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

/** Transfer list and post form. */
export function Transfers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<TransferList>(
      `/app/transfers?storeId=${encodeURIComponent(storeId)}`,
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
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<TransferList>(`/app/transfers?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) =>
        setRows(
          body.transfers.map((transfer) => [
            transfer.transferId,
            transfer.fromStoreId,
            transfer.toStoreId,
            transfer.sku,
            String(transfer.quantity),
            transfer.state,
          ]),
        ),
      )
      .catch(() => setError("Select a store before opening transfers."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Transfers"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceForm
        title="Post transfer"
        submitLabel="Post transfer"
        fields={[
          { name: "fromStoreId", label: "From store id" },
          { name: "toStoreId", label: "To store id" },
          { name: "sku", label: "SKU" },
          { name: "quantity", label: "Quantity", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend("/app/transfers", {
            fromStoreId: values.fromStoreId,
            toStoreId: values.toStoreId,
            sku: values.sku,
            quantity: Number(values.quantity),
          });
          await reload();
        }}
      />
      <ResourceTable
        caption="Transfers"
        columns={["Transfer", "From", "To", "SKU", "Qty", "State"]}
        rows={rows}
        empty="No transfers touch the selected store."
      />
    </section>
  );
}
