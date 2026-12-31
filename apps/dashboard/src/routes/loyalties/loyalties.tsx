/**
 * Stackra file contract:
 * Purpose: read, earn and redeem loyalty points for a customer.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { StatCard } from "#src/components/stat-card";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type CustomerList = {
  customers: { customerId: string; name: string; email: string }[];
};
type LoyaltyBalance = { accountId: string; points: number };

/** Loyalty lookup and point movements. */
export function Loyalties() {
  const [customers, setCustomers] = useState<CustomerList["customers"]>([]);
  const [balance, setBalance] = useState<LoyaltyBalance | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<CustomerList>("/app/customers")
      .then((body) => setCustomers(body.customers))
      .catch(() => setError("Customers could not be loaded."));
  }, []);

  return (
    <PanelPage
      title="Loyalty"
      description="Read a balance, then earn or redeem points for one customer."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load loyalty">
          {error}
        </PanelAlert>
      ) : null}
      {balance ? (
        <StatCard
          label="Loyalty points"
          value={String(balance.points)}
          hint={balance.accountId ? `Account ${balance.accountId}` : "No loyalty account yet"}
        />
      ) : null}
      <ResourceForm
        title="Read loyalty"
        submitLabel="Read points"
        fields={[{ name: "customerId", label: "Customer id" }]}
        onSubmit={async (values) => {
          const body = await apiGet<LoyaltyBalance>(
            `/app/loyalties/read?customerId=${encodeURIComponent(values.customerId ?? "")}`,
          );
          setBalance(body);
        }}
      />
      <ResourceForm
        title="Earn points"
        submitLabel="Earn points"
        fields={[
          { name: "customerId", label: "Customer id" },
          { name: "points", label: "Points", type: "number" },
        ]}
        onSubmit={async (values) => {
          const body = await apiSend<LoyaltyBalance>("/app/loyalties/earn", {
            customerId: values.customerId,
            points: Number(values.points),
          });
          setBalance(body);
        }}
      />
      <ResourceForm
        title="Redeem points"
        submitLabel="Redeem points"
        fields={[
          { name: "customerId", label: "Customer id" },
          { name: "points", label: "Points", type: "number" },
        ]}
        onSubmit={async (values) => {
          const body = await apiSend<LoyaltyBalance>("/app/loyalties/redeem", {
            customerId: values.customerId,
            points: Number(values.points),
          });
          setBalance(body);
        }}
      />
      <ResourceTable
        caption="Customers"
        columns={["Customer", "Name", "Email"]}
        rows={customers.map((customer) => [customer.customerId, customer.name, customer.email])}
        empty="No customers are recorded yet."
      />
    </PanelPage>
  );
}
