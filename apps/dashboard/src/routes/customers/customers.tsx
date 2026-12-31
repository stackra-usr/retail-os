/**
 * Stackra file contract:
 * Purpose: list customers, create a customer, update marketing consent and read loyalty.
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
  const [customers, setCustomers] = useState<CustomerList["customers"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loyalty, setLoyalty] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<CustomerList>("/app/customers");
    setCustomers(body.customers);
  }

  useEffect(() => {
    void apiGet<CustomerList>("/app/customers")
      .then((body) => setCustomers(body.customers))
      .catch(() => setError("Customers could not be loaded."));
  }, []);

  return (
    <PanelPage
      title="Customers"
      description="Customer records, marketing consent and loyalty lookup."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load customers">
          {error}
        </PanelAlert>
      ) : null}
      {loyalty ? (
        <PanelAlert status="accent" title="Loyalty">
          {loyalty}
        </PanelAlert>
      ) : null}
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
        rows={customers.map((customer) => [
          customer.customerId,
          customer.name,
          customer.email,
          statusChip(customer.marketing),
          statusChip(customer.contactable ? "yes" : "no"),
        ])}
        empty="No customers are recorded yet."
      />
    </PanelPage>
  );
}
