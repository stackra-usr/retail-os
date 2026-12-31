/**
 * Stackra file contract:
 * Purpose: list catalog products and create a product with opening stock.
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
import { selectedStoreId } from "#src/functions/selected-store.function";

type ProductList = {
  products: { sku: string; name: string; barcode: string; priceMinor: number; onHand: number }[];
};
type ScanResult = { sku: string; name: string; priceMinor: number; onHand: number };

/** Catalog page for the selected store. */
export function Catalog() {
  const [products, setProducts] = useState<ProductList["products"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [scan, setScan] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<ProductList>(`/app/products?storeId=${encodeURIComponent(storeId)}`);
    setProducts(body.products);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) =>
        apiGet<ProductList>(`/app/products?storeId=${encodeURIComponent(storeId)}`),
      )
      .then((body) => setProducts(body.products))
      .catch(() => setError("Select a store before opening the catalog."));
  }, []);

  return (
    <PanelPage title="Catalog" description="Products and opening stock for the selected store.">
      {error ? (
        <PanelAlert status="danger" title="Could not load catalog">
          {error}
        </PanelAlert>
      ) : null}
      {scan ? (
        <PanelAlert status="success" title="Scan result">
          {scan}
        </PanelAlert>
      ) : null}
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
      <ResourceForm
        title="Scan barcode"
        submitLabel="Scan"
        fields={[{ name: "barcode", label: "Barcode" }]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          const body = await apiGet<ScanResult>(
            `/app/products/scan?storeId=${encodeURIComponent(storeId)}&barcode=${encodeURIComponent(values.barcode ?? "")}`,
          );
          setScan(
            `${body.name} (${body.sku}): ${body.priceMinor} minor units, ${body.onHand} on hand.`,
          );
        }}
      />
      <ResourceTable
        caption="Catalog"
        columns={["SKU", "Name", "Barcode", "Price", "On hand"]}
        rows={products.map((product) => [
          product.sku,
          product.name,
          product.barcode,
          String(product.priceMinor),
          String(product.onHand),
        ])}
        empty="No products are listed for the selected store."
      />
    </PanelPage>
  );
}
