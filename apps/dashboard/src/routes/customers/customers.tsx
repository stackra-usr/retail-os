/**
 * Stackra file contract:
 * Purpose: list customers and whether marketing contact is allowed.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type CustomerList = {
  customers: { name: string; email: string; marketing: string; contactable: boolean }[];
};

/** Documents the Customers declaration in this file. */
export function Customers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<CustomerList>("/app/customers")
      .then((body) =>
        setRows(
          body.customers.map((customer) => [
            customer.name,
            customer.email,
            customer.marketing,
            customer.contactable ? "yes" : "no",
          ]),
        ),
      )
      .catch(() => setError("Customers could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Customers"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Customers"
        columns={["Name", "Email", "Marketing", "Contactable"]}
        rows={rows}
        empty="No customers are recorded yet."
      />
    </section>
  );
}
