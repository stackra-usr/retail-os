/**
 * Stackra file contract:
 * Purpose: list promotions and create a half-open promotion window.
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

type PromotionList = {
  promotions: { code: string; name: string; discountMinor: number; activeNow: boolean }[];
};

/** Promotion list and create form. */
export function Promotions() {
  const [promotions, setPromotions] = useState<PromotionList["promotions"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<PromotionList>("/app/promotions");
    setPromotions(body.promotions);
  }

  useEffect(() => {
    void apiGet<PromotionList>("/app/promotions")
      .then((body) => setPromotions(body.promotions))
      .catch(() => setError("Promotions could not be loaded."));
  }, []);

  return (
    <PanelPage
      title="Promotions"
      description="Half-open promotion windows that checkout may apply."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load promotions">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Create promotion"
        submitLabel="Create promotion"
        fields={[
          { name: "code", label: "Code" },
          { name: "name", label: "Name" },
          { name: "discountMinor", label: "Discount (minor units)", type: "number" },
          { name: "startsAt", label: "Starts at (epoch ms)", type: "number" },
          { name: "endsAt", label: "Ends at (epoch ms)", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend("/app/promotions", {
            code: values.code,
            name: values.name,
            discountMinor: Number(values.discountMinor),
            startsAt: Number(values.startsAt),
            endsAt: Number(values.endsAt),
          });
          await reload();
        }}
      />
      <ResourceTable
        caption="Promotions"
        columns={["Code", "Name", "Discount", "Active now"]}
        rows={promotions.map((promotion) => [
          promotion.code,
          promotion.name,
          String(promotion.discountMinor),
          statusChip(promotion.activeNow ? "yes" : "no"),
        ])}
        empty="No promotions are recorded yet."
      />
    </PanelPage>
  );
}
