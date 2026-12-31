/**
 * Stackra file contract:
 * Purpose: the page of the item route, used here as a store detail screen.
 * Boundary: presentation and live API reads.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Card, Spinner } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import type { HomeStackParamList } from "#src/navigation/home-stack-param-list";

type StockList = { levels: { sku: string; onHand: number; version: number }[] };
type SaleList = {
  sales: {
    saleId: string;
    receiptId: string;
    totalMinor: number;
    taxMinor: number;
    state: string;
  }[];
};

/** The store page, titled with its `id` param. */
export function Item({ route }: NativeStackScreenProps<HomeStackParamList, "Item">) {
  const [stock, setStock] = useState<StockList["levels"]>([]);
  const [sales, setSales] = useState<SaleList["sales"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storeId = encodeURIComponent(route.params.id);
    void Promise.all([
      apiGet<StockList>(`/app/stocks?storeId=${storeId}`),
      apiGet<SaleList>(`/app/sales?storeId=${storeId}`),
    ])
      .then(([stockBody, salesBody]) => {
        setStock(stockBody.levels);
        setSales(salesBody.sales);
        setError(null);
      })
      .catch(() => setError("Stock and sales could not be loaded."))
      .finally(() => setLoading(false));
  }, [route.params.id]);

  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{`Store ${route.params.id}`}</Card.Title>
          <Card.Description>
            {`${stock.length} stock row(s) and ${sales.length} sale(s).`}
          </Card.Description>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Store detail unavailable"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && stock.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No stock rows"}</Card.Title>
            <Card.Description>{"This store has no stock levels listed."}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {stock.map((level) => (
        <Card key={level.sku}>
          <Card.Body>
            <Card.Title>{level.sku}</Card.Title>
            <Card.Description>{`${level.onHand} on hand · version ${level.version}`}</Card.Description>
          </Card.Body>
        </Card>
      ))}
      {!loading && !error && sales.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No sales"}</Card.Title>
            <Card.Description>{"This store has no finalized sales listed."}</Card.Description>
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
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
