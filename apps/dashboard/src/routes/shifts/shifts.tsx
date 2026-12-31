/**
 * Stackra file contract:
 * Purpose: list shifts of the selected store.
 * Boundary: live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type Selected = { store: { id: string } | null };
type ShiftList = {
  shifts: {
    shiftId: string;
    deviceId: string;
    state: string;
    floatMinor: number;
    expectedMinor: number;
  }[];
};

/** Documents the Shifts declaration in this file. */
export function Shifts() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<Selected>("/app/stores/selected")
      .then(async (selected) => {
        if (!selected.store) throw new Error("no_store");
        const body = await apiGet<ShiftList>(
          `/app/shifts?storeId=${encodeURIComponent(selected.store.id)}`,
        );
        setRows(
          body.shifts.map((shift) => [
            shift.shiftId,
            shift.deviceId,
            shift.state,
            String(shift.floatMinor),
            String(shift.expectedMinor),
          ]),
        );
      })
      .catch(() => setError("Select a store before opening shifts."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Shifts"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceTable
        caption="Shifts"
        columns={["Shift", "Device", "State", "Float", "Expected"]}
        rows={rows}
        empty="No shifts are listed for the selected store."
      />
    </section>
  );
}
