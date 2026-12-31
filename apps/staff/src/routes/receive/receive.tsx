/**
 * Stackra file contract:
 * Purpose: the page of the receive route: add units of one SKU at the selected store.
 * Boundary: presentation and live API writes. Owner or store manager only; the API refuses other roles.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { Button, Card, Input, Label, Spinner, TextField } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStore } from "#src/functions/selected-store.function";

type ReceiveResult = { sku: string; onHand: number };

/** The receive-stock page. */
export function Receive() {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string | null>(null);
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReceiveResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void selectedStore()
      .then((store) => {
        setStoreId(store.id);
        setStoreName(store.name);
        setError(null);
      })
      .catch(() => setError("Select a store on Home before receiving stock."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body className="gap-3">
          <Card.Title>{"Receive stock"}</Card.Title>
          <Card.Description>
            {storeName
              ? `Add units at ${storeName}. Owner or store manager only.`
              : "Add units at the selected store. Owner or store manager only."}
          </Card.Description>
          <TextField>
            <Label>{"SKU"}</Label>
            <Input
              accessibilityLabel="SKU"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSku}
              placeholder="SKU"
              value={sku}
            />
          </TextField>
          <TextField>
            <Label>{"Quantity"}</Label>
            <Input
              accessibilityLabel="Quantity"
              keyboardType="number-pad"
              onChangeText={setQuantity}
              placeholder="1"
              value={quantity}
            />
          </TextField>
          <Button
            variant="secondary"
            isDisabled={saving || !storeId}
            onPress={() => {
              const parsed = Number(quantity);
              if (!storeId) {
                setError("Select a store on Home before receiving stock.");
                return;
              }
              if (!sku.trim() || !Number.isInteger(parsed) || parsed < 1) {
                setError("Enter a SKU and a whole quantity of at least 1.");
                return;
              }
              setSaving(true);
              setError(null);
              setResult(null);
              void apiSend<ReceiveResult>("/app/stocks/receive", {
                storeId,
                sku: sku.trim(),
                quantity: parsed,
              })
                .then((body) => setResult(body))
                .catch(() =>
                  setError(
                    "Stock could not be received. Owner or store manager access is required.",
                  ),
                )
                .finally(() => setSaving(false));
            }}
          >
            {saving ? "Receiving…" : "Receive stock"}
          </Button>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Receive failed"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {result ? (
        <Card>
          <Card.Body>
            <Card.Title>{result.sku}</Card.Title>
            <Card.Description>{`${result.onHand} on hand after receive.`}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
    </Screen>
  );
}
