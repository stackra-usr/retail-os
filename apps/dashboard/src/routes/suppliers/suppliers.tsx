/**
 * Stackra file contract:
 * Purpose: list suppliers, create a pending supplier and approve one.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type SupplierList = { suppliers: { supplierId: string; name: string; status: string }[] };

/** Supplier list, create and approve forms. */
export function Suppliers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<SupplierList>("/app/suppliers");
    setRows(
      body.suppliers.map((supplier) => [supplier.supplierId, supplier.name, supplier.status]),
    );
  }

  useEffect(() => {
    void apiGet<SupplierList>("/app/suppliers")
      .then((body) =>
        setRows(
          body.suppliers.map((supplier) => [supplier.supplierId, supplier.name, supplier.status]),
        ),
      )
      .catch(() => setError("Suppliers could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Suppliers"}</h2>
      {error ? <p role="alert">{error}</p> : null}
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
        rows={rows}
        empty="No suppliers are recorded yet."
      />
    </section>
  );
}
