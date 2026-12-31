/**
 * Stackra file contract:
 * Purpose: Read the selected store for staff screens that need a store id.
 * Boundary: HTTP only. Never imports a service package.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */
import { apiGet } from "./api-get.function";

type SelectedStore = { store: { id: string; name: string; status: string } | null };

/** Selected store, or a refusal when none is chosen. */
export async function selectedStore(): Promise<{ id: string; name: string; status: string }> {
  const selected = await apiGet<SelectedStore>("/app/stores/selected");
  if (!selected.store) throw new Error("no_store");
  return selected.store;
}
