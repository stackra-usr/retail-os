/**
 * Stackra file contract:
 * Purpose: the page of the item route, used here as a store detail screen.
 * Boundary: presentation and live API reads.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Card } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import type { RootStackParamList } from "#src/navigation/root-stack-param-list";

type StockList = { levels: { sku: string; onHand: number }[] };
type SaleList = { sales: { saleId: string; totalMinor: number }[] };

/** The store page, titled with its `id` param. */
export function Item({ route }: NativeStackScreenProps<RootStackParamList, "Item">) {
  const [stock, setStock] = useState<StockList["levels"]>([]);
  const [sales, setSales] = useState<SaleList["sales"]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storeId = encodeURIComponent(route.params.id);
    void Promise.all([
      fetch(`http://localhost:4000/app/stocks?storeId=${storeId}`, {
        headers: { accept: "application/json" },
      }),
      fetch(`http://localhost:4000/app/sales?storeId=${storeId}`, {
        headers: { accept: "application/json" },
      }),
    ])
      .then(async ([stockResponse, salesResponse]) => {
        if (!stockResponse.ok || !salesResponse.ok) throw new Error("store");
        const stockBody = (await stockResponse.json()) as StockList;
        const salesBody = (await salesResponse.json()) as SaleList;
        setStock(stockBody.levels);
        setSales(salesBody.sales);
      })
      .catch(() => setError("Stock and sales could not be loaded."));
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
      {error ? (
        <Card>
          <Card.Body>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {stock.map((level) => (
        <Card key={level.sku}>
          <Card.Body>
            <Card.Title>{level.sku}</Card.Title>
            <Card.Description>{`${level.onHand} on hand`}</Card.Description>
          </Card.Body>
        </Card>
      ))}
      {sales.map((sale) => (
        <Card key={sale.saleId}>
          <Card.Body>
            <Card.Title>{sale.saleId}</Card.Title>
            <Card.Description>{`${sale.totalMinor} minor units`}</Card.Description>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
