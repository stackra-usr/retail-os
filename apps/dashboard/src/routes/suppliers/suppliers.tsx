/**
 * Stackra file contract:
 * Purpose: list suppliers and their approval status.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type SupplierList = { suppliers: { supplierId: string; name: string; status: string }[] };

/** Documents the Suppliers declaration in this file. */
export function Suppliers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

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
      <ResourceTable
        caption="Suppliers"
        columns={["Supplier", "Name", "Status"]}
        rows={rows}
        empty="No suppliers are recorded yet."
      />
    </section>
  );
}
