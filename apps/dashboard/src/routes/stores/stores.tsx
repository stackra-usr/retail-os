/**
 * Stackra file contract:
 * Purpose: list stores the signed-in staff member may enter.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** Store list page. */
export function Stores() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => setRows(body.stores.map((store) => [store.name, store.status, store.id])))
      .catch(() => setError("Stores could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Stores"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Stores"
        columns={["Name", "Status", "Id"]}
        rows={rows}
        empty="No stores are available to this session."
      />
    </section>
  );
}
