/**
 * Stackra file contract:
 * Purpose: React hook subscribing to the Organza Staff reactive store.
 * Boundary: Subscription hook only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { useSyncExternalStore } from "react";

import { staffStore } from "#src/functions/staff-store";
import type { StaffAppState } from "#src/types/staff-app-state.type";

/** Subscribes to the reactive Organza Staff application state. */
export function useStaffState(): StaffAppState {
  return useSyncExternalStore(staffStore.subscribeStaffState, staffStore.getStaffState);
}
