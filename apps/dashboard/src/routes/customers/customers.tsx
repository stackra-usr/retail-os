/**
 * Stackra file contract:
 * Purpose: list customers, create a customer, update marketing consent and read loyalty.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type CustomerList = {
  customers: {
    customerId: string;
    name: string;
    email: string;
    marketing: string;
    contactable: boolean;
  }[];
};

/** Customer records and loyalty lookup. */
export function Customers() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loyalty, setLoyalty] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<CustomerList>("/app/customers");
    setRows(
      body.customers.map((customer) => [
        customer.customerId,
        customer.name,
        customer.email,
        customer.marketing,
        customer.contactable ? "yes" : "no",
      ]),
    );
  }

  useEffect(() => {
    void apiGet<CustomerList>("/app/customers")
      .then((body) =>
        setRows(
          body.customers.map((customer) => [
            customer.customerId,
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
      {loyalty ? <p>{loyalty}</p> : null}
      <ResourceForm
        title="Create customer"
        submitLabel="Create customer"
        fields={[
          { name: "name", label: "Name" },
          { name: "email", label: "Email", type: "email" },
          { name: "marketing", label: "Marketing", defaultValue: "unknown" },
        ]}
        onSubmit={async (values) => {
          await apiSend("/app/customers", values);
          await reload();
        }}
      />
      <ResourceForm
        title="Update marketing consent"
        submitLabel="Update consent"
        fields={[
          { name: "customerId", label: "Customer id" },
          { name: "marketing", label: "Marketing", defaultValue: "granted" },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/customers/${encodeURIComponent(values.customerId ?? "")}`,
            {
              customerId: values.customerId,
              marketing: values.marketing,
            },
            "PATCH",
          );
          await reload();
        }}
      />
      <ResourceForm
        title="Read loyalty"
        submitLabel="Read points"
        fields={[{ name: "customerId", label: "Customer id" }]}
        onSubmit={async (values) => {
          const body = await apiGet<{ points: number }>(
            `/app/loyalties/read?customerId=${encodeURIComponent(values.customerId ?? "")}`,
          );
          setLoyalty(`Loyalty points: ${body.points}.`);
        }}
      />
      <ResourceTable
        caption="Customers"
        columns={["Customer", "Name", "Email", "Marketing", "Contactable"]}
        rows={rows}
        empty="No customers are recorded yet."
      />
    </section>
  );
}
