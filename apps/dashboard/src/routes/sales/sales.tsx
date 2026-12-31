/**
 * Stackra file contract:
 * Purpose: list sales of the selected store, reprint, refund and hand committed outbox events to integrations.
 * Boundary: live API reads and writes. Delivery uses ids only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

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
type OutboxList = {
  events: { eventId: string; eventName: string; saleId: string; storeId: string }[];
};
type InstallationList = {
  installations: { installationId: string; storeId: string; state: string }[];
};

/** Sales, refunds, reprints and outbox handoff. */
export function Sales() {
  const [rows, setRows] = useState<string[][]>([]);
  const [events, setEvents] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const [sales, outbox] = await Promise.all([
      apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(storeId)}`),
      apiGet<OutboxList>(`/app/sales/outbox?storeId=${encodeURIComponent(storeId)}`),
    ]);
    setRows(
      sales.sales.map((sale) => [
        sale.saleId,
        sale.receiptId,
        String(sale.totalMinor),
        String(sale.taxMinor),
        String(sale.discountMinor ?? 0),
        sale.state,
      ]),
    );
    setEvents(
      outbox.events.map((event) => [event.eventId, event.eventName, event.saleId, event.storeId]),
    );
  }

  useEffect(() => {
    void selectedStoreId()
      .then(async (storeId) => {
        const [sales, outbox] = await Promise.all([
          apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(storeId)}`),
          apiGet<OutboxList>(`/app/sales/outbox?storeId=${encodeURIComponent(storeId)}`),
        ]);
        setRows(
          sales.sales.map((sale) => [
            sale.saleId,
            sale.receiptId,
            String(sale.totalMinor),
            String(sale.taxMinor),
            String(sale.discountMinor ?? 0),
            sale.state,
          ]),
        );
        setEvents(
          outbox.events.map((event) => [
            event.eventId,
            event.eventName,
            event.saleId,
            event.storeId,
          ]),
        );
      })
      .catch(() => setError("Select a store before opening sales."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Sales"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      {notice ? <p>{notice}</p> : null}
      <ResourceForm
        title="Reprint receipt"
        submitLabel="Reprint"
        fields={[{ name: "saleId", label: "Sale id" }]}
        onSubmit={async (values) => {
          const printed = await apiSend<{ receiptNumber: string }>("/app/receipts/reprint", {
            saleId: values.saleId,
          });
          setNotice(`Reprinted ${printed.receiptNumber}.`);
        }}
      />
      <ResourceForm
        title="Refund sale"
        submitLabel="Refund"
        fields={[
          { name: "saleId", label: "Sale id" },
          { name: "sku", label: "SKU", required: false },
          { name: "unitsRestocked", label: "Units restocked", type: "number", defaultValue: "0" },
          { name: "refundMinor", label: "Refund (minor units)", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend("/app/sale-returns/refund", {
            saleId: values.saleId,
            sku: values.sku ?? "",
            unitsRestocked: Number(values.unitsRestocked),
            refundMinor: Number(values.refundMinor),
          });
          await reload();
        }}
      />
      <ResourceForm
        title="Deliver committed sale events"
        submitLabel="Hand off outbox"
        fields={[]}
        onSubmit={async () => {
          const storeId = await selectedStoreId();
          const [outbox, installations] = await Promise.all([
            apiGet<OutboxList>(`/app/sales/outbox?storeId=${encodeURIComponent(storeId)}`),
            apiGet<InstallationList>("/app/installations"),
          ]);
          const active = installations.installations.filter(
            (row) => row.storeId === storeId && row.state === "active",
          );
          let delivered = 0;
          for (const event of outbox.events) {
            for (const installation of active) {
              await apiSend("/app/deliveries/record", {
                eventId: event.eventId,
                eventName: event.eventName,
                installationId: installation.installationId,
                storeId,
              });
              delivered += 1;
            }
          }
          setNotice(`Recorded ${delivered} delivery row(s) from the committed outbox.`);
        }}
      />
      <ResourceTable
        caption="Sales"
        columns={["Sale", "Receipt", "Total", "Tax", "Discount", "State"]}
        rows={rows}
        empty="No sales are posted for the selected store."
      />
      <ResourceTable
        caption="Sale outbox"
        columns={["Event", "Name", "Sale", "Store"]}
        rows={events}
        empty="No committed sale events are waiting for delivery."
      />
    </section>
  );
}
