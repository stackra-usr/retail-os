/**
 * Stackra file contract:
 * Purpose: list promotions and create a half-open promotion window.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type PromotionList = {
  promotions: { code: string; name: string; discountMinor: number; activeNow: boolean }[];
};

/** Promotion list and create form. */
export function Promotions() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<PromotionList>("/app/promotions");
    setRows(
      body.promotions.map((promotion) => [
        promotion.code,
        promotion.name,
        String(promotion.discountMinor),
        promotion.activeNow ? "yes" : "no",
      ]),
    );
  }

  useEffect(() => {
    void apiGet<PromotionList>("/app/promotions")
      .then((body) =>
        setRows(
          body.promotions.map((promotion) => [
            promotion.code,
            promotion.name,
            String(promotion.discountMinor),
            promotion.activeNow ? "yes" : "no",
          ]),
        ),
      )
      .catch(() => setError("Promotions could not be loaded."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Promotions"}</h2>
      {error ? <p role="alert">{error}</p> : null}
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
        rows={rows}
        empty="No promotions are recorded yet."
      />
    </section>
  );
}
