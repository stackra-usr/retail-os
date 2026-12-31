/**
 * Stackra file contract:
 * Purpose: show net sales for the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type NetSales = { currency: string; netMinor: number };

/** Documents the Reports declaration in this file. */
export function Reports() {
  const [report, setReport] = useState<NetSales | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        setReport(
          await apiGet<NetSales>(
            `/app/reports/net?storeId=${encodeURIComponent(selected.store.id)}`,
          ),
        );
      })
      .catch(() => setError("Select a store before opening reports."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Reports"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      {report ? <p>{`Net sales: ${report.netMinor} ${report.currency} minor units.`}</p> : null}
    </section>
  );
}
