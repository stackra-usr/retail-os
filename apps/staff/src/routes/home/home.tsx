/**
 * Stackra file contract:
 * Purpose: the page of the home route: stores the signed-in staff member may enter.
 * Boundary: presentation, navigation and live API reads.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { useNavigation } from "@react-navigation/native";
import { Button, Card } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** The Home tab's page. */
export function Home() {
  const navigation = useNavigation();
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => setStores(body.stores))
      .catch(() => setError("Stores could not be loaded. Store the local token in Settings."));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{"Stores"}</Card.Title>
          <Card.Description>{"Open a store to review stock and recent sales."}</Card.Description>
        </Card.Body>
      </Card>
      {error ? (
        <Card>
          <Card.Body>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {stores.map((store) => (
        <Card key={store.id}>
          <Card.Body className="gap-3">
            <Card.Title>{store.name}</Card.Title>
            <Card.Description>{store.status}</Card.Description>
            <Button
              variant="secondary"
              onPress={() => {
                void apiSend(
                  `/app/stores/${encodeURIComponent(store.id)}/select`,
                  {
                    storeId: store.id,
                  },
                  "PUT",
                ).finally(() => navigation.navigate("Item", { id: store.id }));
              }}
            >
              {"Open store"}
            </Button>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
