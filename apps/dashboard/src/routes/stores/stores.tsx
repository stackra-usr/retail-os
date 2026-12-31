/**
 * Stackra file contract:
 * Purpose: list stores the signed-in staff member may enter, and create a store.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** Store list and owner create form. */
export function Stores() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<StoreList>("/app/stores");
    setRows(body.stores.map((store) => [store.name, store.status, store.id]));
  }

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => setRows(body.stores.map((store) => [store.name, store.status, store.id])))
      .catch(() => setError("Stores could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stores"}</h2>
      {error ? <p role="alert">{error}</p> : null}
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
        rows={rows}
        empty="No stores are available to this session."
      />
    </section>
  );
}
