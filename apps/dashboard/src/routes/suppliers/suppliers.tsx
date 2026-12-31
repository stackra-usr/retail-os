/**
 * Stackra file contract:
 * Purpose: list suppliers, create a pending supplier and approve one.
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
import { statusChip } from "#src/functions/status-chip.function";

type SupplierList = { suppliers: { supplierId: string; name: string; status: string }[] };

/** Supplier list, create and approve forms. */
export function Suppliers() {
  const [suppliers, setSuppliers] = useState<SupplierList["suppliers"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<SupplierList>("/app/suppliers");
    setSuppliers(body.suppliers);
  }

  useEffect(() => {
    void apiGet<SupplierList>("/app/suppliers")
      .then((body) => setSuppliers(body.suppliers))
      .catch(() => setError("Suppliers could not be loaded."));
  }, []);

  return (
    <PanelPage title="Suppliers" description="Supplier records and owner approval.">
      {error ? (
        <PanelAlert status="danger" title="Could not load suppliers">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Create supplier"
        submitLabel="Create supplier"
        fields={[{ name: "name", label: "Supplier name" }]}
        onSubmit={async (values) => {
          await apiSend("/app/suppliers", { name: values.name });
          await reload();
        }}
      />
      <ResourceForm
        title="Approve supplier"
        submitLabel="Approve supplier"
        fields={[{ name: "supplierId", label: "Supplier id" }]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/suppliers/${encodeURIComponent(values.supplierId ?? "")}/approve`,
            {
              supplierId: values.supplierId,
            },
            "PUT",
          );
          await reload();
        }}
      />
      <ResourceTable
        caption="Suppliers"
        columns={["Supplier", "Name", "Status"]}
        rows={suppliers.map((supplier) => [
          supplier.supplierId,
          supplier.name,
          statusChip(supplier.status),
        ])}
        empty="No suppliers are recorded yet."
      />
    </PanelPage>
  );
}
