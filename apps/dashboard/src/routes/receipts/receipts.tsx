/**
 * Stackra file contract:
 * Purpose: list issued receipts from the selected store's sales and reprint one.
 * Boundary: live API reads and writes. Receipt identity comes from the sale list.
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

type SaleList = {
  sales: { saleId: string; receiptId: string; totalMinor: number; state: string }[];
};

/** Receipt list and reprint form. */
export function Receipts() {
  const [sales, setSales] = useState<SaleList["sales"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(storeId)}`);
    setSales(body.sales);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) => apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(storeId)}`))
      .then((body) => setSales(body.sales))
      .catch(() => setError("Select a store before opening receipts."));
  }, []);

  return (
    <PanelPage
      title="Receipts"
      description="Issued receipts for the selected store. Reprint keeps the original receipt number."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load receipts">
          {error}
        </PanelAlert>
      ) : null}
      {notice ? (
        <PanelAlert status="success" title="Receipt reprinted">
          {notice}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Reprint receipt"
        submitLabel="Reprint"
        fields={[{ name: "saleId", label: "Sale id" }]}
        onSubmit={async (values) => {
          const printed = await apiSend<{ receiptNumber: string }>("/app/receipts/reprint", {
            saleId: values.saleId,
          });
          setNotice(`Reprinted ${printed.receiptNumber}.`);
          await reload();
        }}
      />
      <ResourceTable
        caption="Receipts"
        columns={["Receipt", "Sale", "Total", "State"]}
        rows={sales.map((sale) => [
          sale.receiptId,
          sale.saleId,
          String(sale.totalMinor),
          statusChip(sale.state),
        ])}
        empty="No receipts are issued for the selected store."
      />
    </PanelPage>
  );
}
