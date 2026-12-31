/**
 * Stackra file contract:
 * Purpose: the page of the sales route: finalized sales of the selected store.
 * Boundary: presentation and live API reads.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { Card, Spinner } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import { selectedStore } from "#src/functions/selected-store.function";

type SaleList = {
  sales: {
    saleId: string;
    receiptId: string;
    totalMinor: number;
    taxMinor: number;
    discountMinor?: number;
    state: string;
    customerId?: string;
  }[];
};

/** The Sales tab's page. */
export function Sales() {
  const [storeName, setStoreName] = useState<string | null>(null);
  const [sales, setSales] = useState<SaleList["sales"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void selectedStore()
      .then(async (store) => {
        setStoreName(store.name);
        const body = await apiGet<SaleList>(`/app/sales?storeId=${encodeURIComponent(store.id)}`);
        setSales(body.sales);
        setError(null);
      })
      .catch(() =>
        setError(
          "Select a store on Home, then store the local token in Settings if this persists.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{"Sales"}</Card.Title>
          <Card.Description>
            {storeName
              ? `Finalized sales for ${storeName}.`
              : "Finalized sales for the selected store."}
          </Card.Description>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Sales unavailable"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && sales.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No sales"}</Card.Title>
            <Card.Description>
              {"No finalized sales are listed for the selected store."}
            </Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {sales.map((sale) => (
        <Card key={sale.saleId}>
          <Card.Body>
            <Card.Title>{sale.saleId}</Card.Title>
            <Card.Description>
              {`${sale.totalMinor} minor units · tax ${sale.taxMinor} · ${sale.state}`}
            </Card.Description>
            <Card.Description>{`Receipt ${sale.receiptId}`}</Card.Description>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
