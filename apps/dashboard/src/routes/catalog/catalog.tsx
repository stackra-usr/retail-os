/**
 * Stackra file contract:
 * Purpose: list catalog products and stock for the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type ProductList = {
  products: { sku: string; name: string; barcode: string; priceMinor: number; onHand: number }[];
};

/** Documents the Catalog declaration in this file. */
export function Catalog() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<ProductList>(
          `/app/products?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.products.map((product) => [
            product.sku,
            product.name,
            product.barcode,
            String(product.priceMinor),
            String(product.onHand),
          ]),
        );
      })
      .catch(() => setError("Select a store before opening the catalog."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Catalog"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Catalog"
        columns={["SKU", "Name", "Barcode", "Price", "On hand"]}
        rows={rows}
        empty="No products are listed for the selected store."
      />
    </section>
  );
}
