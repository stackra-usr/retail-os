/**
 * Stackra file contract:
 * Purpose: the overview page of the merchant dashboard.
 * Boundary: presentation and live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { useEffect, useState } from "react";

import { apiGet } from "#src/functions/api-get.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** The landing page of the panel. */
export function Home() {
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => setStores(body.stores))
      .catch(() => setError("Stores could not be loaded. Sign in on this machine and retry."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Overview"}</h2>
      <p>{"Open a store, then use Catalog, Sales and Marketplace for the rest of the till day."}</p>
      {error ? <p role="alert">{error}</p> : null}
      <p>{`${stores.length} store(s) available to this session.`}</p>
    </section>
  );
}
