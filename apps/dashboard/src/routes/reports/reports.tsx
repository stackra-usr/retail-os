/**
 * Stackra file contract:
 * Purpose: show net sales for the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { StatCard } from "#src/components/stat-card";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type NetSales = { currency: string; netMinor: number };

/** Net sales report for the selected store. */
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
    <PanelPage title="Reports" description="Net sales for the selected store.">
      {error ? (
        <PanelAlert status="danger" title="Could not load reports">
          {error}
        </PanelAlert>
      ) : null}
      {report ? (
        <StatCard
          label="Net sales"
          value={`${report.netMinor} ${report.currency}`}
          hint="Minor units"
        />
      ) : null}
    </PanelPage>
  );
}
