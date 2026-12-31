/**
 * Stackra file contract:
 * Purpose: Read the selected store id for dashboard writes.
 * Boundary: HTTP only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { apiGet } from "./api-get.function";

type Selected = { store: { id: string } | null };

/** Selected store id, or a refusal when none is chosen. */
export async function selectedStoreId(): Promise<string> {
  const selected = await apiGet<Selected>("/app/stores/selected");
  if (!selected.store) throw new Error("no_store");
  return selected.store.id;
}
