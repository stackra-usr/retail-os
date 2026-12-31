/**
 * Stackra file contract:
 * Purpose: the page of the scan route: barcode lookup against the selected store catalog.
 * Boundary: presentation and live API reads. Camera scanning stays unbound; the barcode is typed.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { Button, Card, Input, Label, Spinner, TextField } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import { selectedStore } from "#src/functions/selected-store.function";

type ScanResult = {
  sku: string;
  name: string;
  priceMinor: number;
  taxMinor: number;
  onHand: number;
};

/** The Scan tab's page. */
export function Scan() {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string | null>(null);
  const [barcode, setBarcode] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [looking, setLooking] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    void selectedStore()
      .then((store) => {
        setStoreId(store.id);
        setStoreName(store.name);
        setError(null);
      })
      .catch(() => setError("Select a store on Home before scanning a barcode."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body className="gap-3">
          <Card.Title>{"Scan"}</Card.Title>
          <Card.Description>
            {storeName
              ? `Look up a barcode at ${storeName}.`
              : "Look up a barcode at the selected store."}
          </Card.Description>
          <TextField>
            <Label>{"Barcode"}</Label>
            <Input
              accessibilityLabel="Barcode"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setBarcode}
              placeholder="Barcode"
              value={barcode}
            />
          </TextField>
          <Button
            variant="secondary"
            isDisabled={looking || !storeId}
            onPress={() => {
              if (!storeId) {
                setError("Select a store on Home before scanning a barcode.");
                return;
              }
              if (!barcode.trim()) {
                setError("Enter a barcode to look up.");
                setResult(null);
                setSearched(true);
                return;
              }
              setLooking(true);
              setError(null);
              setResult(null);
              setSearched(true);
              void apiGet<ScanResult>(
                `/app/products/scan?barcode=${encodeURIComponent(barcode.trim())}&storeId=${encodeURIComponent(storeId)}`,
              )
                .then((body) => setResult(body))
                .catch(() => setError("No matching product was found for that barcode."))
                .finally(() => setLooking(false));
            }}
          >
            {looking ? "Looking up…" : "Look up"}
          </Button>
        </Card.Body>
      </Card>
      {loading || looking ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Lookup failed"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !looking && searched && !error && !result ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No product"}</Card.Title>
            <Card.Description>{"No product matched that barcode."}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {result ? (
        <Card>
          <Card.Body>
            <Card.Title>{result.name}</Card.Title>
            <Card.Description>{`SKU ${result.sku}`}</Card.Description>
            <Card.Description>
              {`${result.priceMinor} minor units · tax ${result.taxMinor} · ${result.onHand} on hand`}
            </Card.Description>
          </Card.Body>
        </Card>
      ) : null}
    </Screen>
  );
}
