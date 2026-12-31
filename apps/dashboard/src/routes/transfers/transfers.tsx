/**
 * Stackra file contract:
 * Purpose: list stock transfers that touch the selected store and post a transfer.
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
  const [transfers, setTransfers] = useState<TransferList["transfers"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<TransferList>(
      `/app/transfers?storeId=${encodeURIComponent(storeId)}`,
    );
    setTransfers(body.transfers);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<TransferList>(`/app/transfers?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) => setTransfers(body.transfers))
      .catch(() => setError("Select a store before opening transfers."));
  }, []);

  return (
    <PanelPage title="Transfers" description="Stock transfers that touch the selected store.">
      {error ? (
        <PanelAlert status="danger" title="Could not load transfers">
          {error}
        </PanelAlert>
      ) : null}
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
        rows={transfers.map((transfer) => [
          transfer.transferId,
          transfer.fromStoreId,
          transfer.toStoreId,
          transfer.sku,
          String(transfer.quantity),
          statusChip(transfer.state),
        ])}
        empty="No transfers touch the selected store."
      />
    </PanelPage>
  );
}
