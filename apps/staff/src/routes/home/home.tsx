/**
 * Stackra file contract:
 * Purpose: the page of the home route: stores the signed-in staff member may enter.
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
import { apiSend } from "#src/functions/api-send.function";
import type { HomeStackParamList } from "#src/navigation/home-stack-param-list";

type StoreList = { stores: { id: string; name: string; status: string }[] };

/** The Home tab's page. */
export function Home() {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<StoreList>("/app/stores")
      .then((body) => {
        setStores(body.stores);
        setError(null);
      })
      .catch(() => setError("Stores could not be loaded. Store the local token in Settings."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{"Stores"}</Card.Title>
          <Card.Description>{"Open a store to review stock and recent sales."}</Card.Description>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Stores unavailable"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && stores.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No stores"}</Card.Title>
            <Card.Description>
              {"No store is listed for this staff member. Ask an owner for a store grant."}
            </Card.Description>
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
              isDisabled={openingId !== null}
              onPress={() => {
                setOpeningId(store.id);
                setError(null);
                void apiSend(
                  `/app/stores/${encodeURIComponent(store.id)}/select`,
                  {
                    storeId: store.id,
                  },
                  "PUT",
                )
                  .then(() => navigation.navigate("Item", { id: store.id }))
                  .catch(() =>
                    setError("The store could not be selected. Check the local token and grant."),
                  )
                  .finally(() => setOpeningId(null));
              }}
            >
              {openingId === store.id ? "Opening…" : "Open store"}
            </Button>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
