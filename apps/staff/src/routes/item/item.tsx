/**
 * Stackra file contract:
 * Purpose: the page of the item route, used here as a store detail screen.
 * Boundary: presentation only; reads its typed route params.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Card } from "heroui-native";

import { Screen } from "#src/components/screen";
import type { RootStackParamList } from "#src/navigation/root-stack-param-list";

/** The store page, titled with its `id` param. */
export function Item({ route }: NativeStackScreenProps<RootStackParamList, "Item">) {
  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{`Store ${route.params.id}`}</Card.Title>
          <Card.Description>
            {"Stock and sales for this store load from the POS API."}
          </Card.Description>
        </Card.Body>
      </Card>
    </Screen>
  );
}
