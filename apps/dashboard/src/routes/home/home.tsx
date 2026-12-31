/**
 * Stackra file contract:
 * Purpose: the overview page of the merchant dashboard.
 * Boundary: local identity stand-in, owner bootstrap, store selection and live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { Tabs } from "@heroui/react";
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { StatCard } from "#src/components/stat-card";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { lowStockThreshold } from "#src/functions/low-stock-threshold.function";
import { statusChip } from "#src/functions/status-chip.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };
type MockIdentity = { mocked: boolean; tokenHint: string };
type Bootstrap = { organizationId: string; storeId: string; staffId: string };
type Selected = { store: { id: string; name?: string } | null };
type ShiftList = { shifts: { shiftId: string; state: string }[] };
type SaleList = {
  sales: { saleId: string; receiptId: string; totalMinor: number; state: string }[];
};
type StockList = { levels: { sku: string; onHand: number }[] };

/**
 * Landing page: store the local token, bootstrap the first owner, select a
 * store and seed the demo catalog against the live POS API. Live widgets read
 * store count, open shifts, recent sales and low stock when a store is selected.
 */
export function Home() {
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [mock, setMock] = useState<MockIdentity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string>("None selected");
  const [openShifts, setOpenShifts] = useState<string>("—");
  const [recentSales, setRecentSales] = useState<string[][]>([]);
  const [lowStock, setLowStock] = useState<string[][]>([]);

  async function reload() {
    const body = await apiGet<StoreList>("/app/stores");
    setStores(body.stores);
    await loadWidgets();
  }

  async function loadWidgets() {
    try {
      const selected = await apiGet<Selected>("/app/stores/selected");
      if (!selected.store) {
        setSelectedName("None selected");
        setOpenShifts("—");
        setRecentSales([]);
        setLowStock([]);
        return;
      }
      setSelectedName(selected.store.name ?? selected.store.id);
      const storeId = selected.store.id;
      const [shifts, sales, stock] = await Promise.all([
        apiGet<ShiftList>(`/app/shifts?storeId=${encodeURIComponent(storeId)}`),
        apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(storeId)}`),
        apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(storeId)}`),
      ]);
      setOpenShifts(String(shifts.shifts.filter((shift) => shift.state === "open").length));
      setRecentSales(
        sales.sales
          .slice(0, 5)
          .map((sale) => [sale.saleId, sale.receiptId, String(sale.totalMinor), sale.state]),
      );
      const threshold = lowStockThreshold();
      setLowStock(
        stock.levels
          .filter((level) => level.onHand <= threshold)
          .map((level) => [level.sku, String(level.onHand)]),
      );
    } catch {
      setOpenShifts("—");
      setRecentSales([]);
      setLowStock([]);
    }
  }

  useEffect(() => {
    void apiGet<MockIdentity>("/api/auth/mock")
      .then(setMock)
      .catch(() => setMock(null));
    void apiGet<StoreList>("/app/stores")
      .then(async (body) => {
        setStores(body.stores);
        await loadWidgets();
      })
      .catch(() =>
        setError("Stores could not be loaded. Store the local development token and retry."),
      );
  }, []);

  return (
    <PanelPage
      title="Overview"
      description="Hosted ZITADEL stays deferred. On this machine, paste the token from `pnpm exec stackra dev token`, then bootstrap the first owner."
    >
      {mock?.mocked ? (
        <PanelAlert status="accent" title="Identity stand-in">
          {`Identity stand-in is active. ${mock.tokenHint}.`}
        </PanelAlert>
      ) : null}
      {error ? (
        <PanelAlert status="danger" title="Could not load overview">
          {error}
        </PanelAlert>
      ) : null}
      {notice ? (
        <PanelAlert status="success" title="Saved">
          {notice}
        </PanelAlert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Stores" value={String(stores.length)} hint="Available to this session" />
        <StatCard label="Selected store" value={selectedName} />
        <StatCard label="Open shifts" value={openShifts} hint="On the selected store" />
        <StatCard
          label="Low stock SKUs"
          value={String(lowStock.length)}
          hint={`On hand at or below ${lowStockThreshold()}`}
        />
      </div>
      <Tabs defaultSelectedKey="setup">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Overview sections">
            <Tabs.Tab id="setup">
              {"Setup"}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="activity">
              {"Live activity"}
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="setup" className="grid gap-4 pt-4">
          <ResourceForm
            title="Local development token"
            submitLabel="Store token"
            fields={[{ name: "token", label: "Bearer token", type: "password" }]}
            onSubmit={(values) => {
              sessionStorage.setItem("retail-os.dev-token", values.token ?? "");
              setNotice("Local token stored for this browser tab.");
            }}
          />
          <ResourceForm
            title="Bootstrap first owner"
            submitLabel="Bootstrap owner"
            fields={[
              { name: "organizationName", label: "Organization name" },
              { name: "storeName", label: "First store name" },
              {
                name: "issuer",
                label: "Issuer",
                defaultValue: "https://zitadel-staging.example.invalid",
              },
              { name: "subject", label: "Subject", defaultValue: "dev-owner" },
              {
                name: "email",
                label: "Email",
                type: "email",
                defaultValue: "owner@example.invalid",
              },
            ]}
            onSubmit={async (values) => {
              const created = await apiSend<Bootstrap>("/app/organizations/bootstrap", values);
              await apiSend(
                `/app/stores/${encodeURIComponent(created.storeId)}/select`,
                {
                  storeId: created.storeId,
                },
                "PUT",
              );
              await reload();
              setNotice(`Owner bootstrapped. Store ${created.storeId} is selected.`);
            }}
          />
          <ResourceForm
            title="Select store"
            submitLabel="Select store"
            fields={[{ name: "storeId", label: "Store id" }]}
            onSubmit={async (values) => {
              await apiSend(
                `/app/stores/${encodeURIComponent(values.storeId ?? "")}/select`,
                {
                  storeId: values.storeId,
                },
                "PUT",
              );
              await loadWidgets();
              setNotice(`Store ${values.storeId} is selected.`);
            }}
          />
          <ResourceForm
            title="Seed demo catalog"
            submitLabel="Seed catalog"
            fields={[{ name: "storeId", label: "Store id" }]}
            onSubmit={async (values) => {
              const seeded = await apiSend<{ skus: string[] }>("/app/products/seed", {
                storeId: values.storeId,
              });
              await loadWidgets();
              setNotice(`Seeded ${seeded.skus.join(", ")}.`);
            }}
          />
        </Tabs.Panel>
        <Tabs.Panel id="activity" className="grid gap-4 pt-4">
          <ResourceTable
            caption="Recent sales"
            columns={["Sale", "Receipt", "Total", "State"]}
            rows={recentSales.map((row) => [row[0], row[1], row[2], statusChip(row[3] ?? "")])}
            empty="No recent sales are posted for the selected store."
          />
          <ResourceTable
            caption="Low stock"
            columns={["SKU", "On hand"]}
            rows={lowStock}
            empty="No SKU is at or below the low-stock threshold."
          />
          <ResourceTable
            caption="Stores"
            columns={["Name", "Status", "Id"]}
            rows={stores.map((store) => [store.name, statusChip(store.status), store.id])}
            empty="No stores are available to this session."
          />
        </Tabs.Panel>
      </Tabs>
    </PanelPage>
  );
}
