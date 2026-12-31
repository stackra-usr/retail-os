/**
 * Stackra file contract:
 * Purpose: list catalog products and create a product with opening stock.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

type ProductList = {
  products: { sku: string; name: string; barcode: string; priceMinor: number; onHand: number }[];
};

/** Catalog page for the selected store. */
export function Catalog() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<ProductList>(`/app/products?storeId=${encodeURIComponent(storeId)}`);
    setRows(
      body.products.map((product) => [
        product.sku,
        product.name,
        product.barcode,
        String(product.priceMinor),
        String(product.onHand),
      ]),
    );
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<ProductList>(`/app/products?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) =>
        setRows(
          body.products.map((product) => [
            product.sku,
            product.name,
            product.barcode,
            String(product.priceMinor),
            String(product.onHand),
          ]),
        ),
      )
      .catch(() => setError("Select a store before opening the catalog."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Catalog"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceForm
        title="Create product"
        submitLabel="Create product"
        fields={[
          { name: "sku", label: "SKU" },
          { name: "barcode", label: "Barcode" },
          { name: "name", label: "Name" },
          { name: "priceMinor", label: "Price (minor units)", type: "number" },
          { name: "taxBps", label: "Tax (bps)", type: "number", defaultValue: "500" },
          { name: "onHand", label: "Opening stock", type: "number", defaultValue: "0" },
        ]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          await apiSend("/app/products", {
            storeId,
            sku: values.sku,
            barcode: values.barcode,
            name: values.name,
            priceMinor: Number(values.priceMinor),
            taxBps: Number(values.taxBps),
            onHand: Number(values.onHand),
          });
          await reload();
        }}
      />
      <ResourceTable
        caption="Catalog"
        columns={["SKU", "Name", "Barcode", "Price", "On hand"]}
        rows={rows}
        empty="No products are listed for the selected store."
      />
    </section>
  );
}
