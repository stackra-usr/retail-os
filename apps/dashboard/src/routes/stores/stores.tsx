/**
 * Stackra file contract:
 * Purpose: list stores the signed-in staff member may enter, and create a store.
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

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** Store list and owner create form. */
export function Stores() {
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<StoreList>("/app/stores");
    setStores(body.stores);
  }

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => setStores(body.stores))
      .catch(() => setError("Stores could not be loaded."));
  }, []);

  return (
    <PanelPage title="Stores" description="Stores the signed-in staff member may enter.">
      {error ? (
        <PanelAlert status="danger" title="Could not load stores">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Create store"
        submitLabel="Create store"
        fields={[{ name: "name", label: "Store name" }]}
        onSubmit={async (values) => {
          await apiSend("/app/stores", { name: values.name });
          await reload();
        }}
      />
      <ResourceTable
        caption="Stores"
        columns={["Name", "Status", "Id"]}
        rows={stores.map((store) => [store.name, statusChip(store.status), store.id])}
        empty="No stores are available to this session."
      />
    </PanelPage>
  );
}
