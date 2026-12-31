/**
 * Stackra file contract:
 * Purpose: the page of the stock route: on-hand levels of the selected store.
 * Boundary: presentation, navigation and live API reads.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Button, Card, Spinner } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import { selectedStore } from "#src/functions/selected-store.function";
import type { StockStackParamList } from "#src/navigation/stock-stack-param-list";

type StockList = { levels: { sku: string; onHand: number; version: number }[] };

/** The Stock tab's page. */
export function Stock() {
  const navigation = useNavigation<NativeStackNavigationProp<StockStackParamList>>();
  const [storeName, setStoreName] = useState<string | null>(null);
  const [levels, setLevels] = useState<StockList["levels"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void selectedStore()
      .then(async (store) => {
        setStoreName(store.name);
        const body = await apiGet<StockList>(`/app/stocks?storeId=${encodeURIComponent(store.id)}`);
        setLevels(body.levels);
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
        <Card.Body className="gap-3">
          <Card.Title>{"Stock"}</Card.Title>
          <Card.Description>
            {storeName
              ? `On-hand levels for ${storeName}.`
              : "On-hand levels for the selected store."}
          </Card.Description>
          <Button variant="secondary" onPress={() => navigation.navigate("Receive")}>
            {"Receive stock"}
          </Button>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Stock unavailable"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && levels.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No stock rows"}</Card.Title>
            <Card.Description>
              {"No stock levels are listed for the selected store."}
            </Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {levels.map((level) => (
        <Card key={level.sku}>
          <Card.Body>
            <Card.Title>{level.sku}</Card.Title>
            <Card.Description>{`${level.onHand} on hand · version ${level.version}`}</Card.Description>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
