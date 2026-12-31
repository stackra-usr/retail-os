/**
 * Stackra file contract:
 * Purpose: list purchase orders of the selected store, create an order and receive units.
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

type PurchaseList = {
  orders: { orderId: string; sku: string; ordered: number; received: number; state: string }[];
};

/** Purchase orders for the selected store. */
export function Purchases() {
  const [orders, setOrders] = useState<PurchaseList["orders"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<PurchaseList>(
      `/app/purchases?storeId=${encodeURIComponent(storeId)}`,
    );
    setOrders(body.orders);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<PurchaseList>(`/app/purchases?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) => setOrders(body.orders))
      .catch(() => setError("Select a store before opening purchases."));
  }, []);

  return (
    <PanelPage
      title="Purchases"
      description="Purchase orders and receiving for the selected store."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load purchases">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Create purchase order"
        submitLabel="Create order"
        fields={[
          { name: "supplierId", label: "Approved supplier id" },
          { name: "sku", label: "SKU" },
          { name: "ordered", label: "Ordered quantity", type: "number" },
        ]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          await apiSend("/app/purchases", {
            storeId,
            supplierId: values.supplierId,
            sku: values.sku,
            ordered: Number(values.ordered),
          });
          await reload();
        }}
      />
      <ResourceForm
        title="Receive purchase"
        submitLabel="Receive units"
        fields={[
          { name: "orderId", label: "Order id" },
          { name: "quantity", label: "Quantity", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend("/app/purchases/receive", {
            orderId: values.orderId,
            quantity: Number(values.quantity),
          });
          await reload();
        }}
      />
      <ResourceTable
        caption="Purchases"
        columns={["Order", "SKU", "Ordered", "Received", "State"]}
        rows={orders.map((order) => [
          order.orderId,
          order.sku,
          String(order.ordered),
          String(order.received),
          statusChip(order.state),
        ])}
        empty="No purchase orders are listed for the selected store."
      />
    </PanelPage>
  );
}
