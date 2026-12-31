/**
 * Stackra file contract:
 * Purpose: list shifts of the selected store, close a shift and approve a variance.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

type ShiftList = {
  shifts: {
    shiftId: string;
    deviceId: string;
    state: string;
    floatMinor: number;
    expectedMinor: number;
  }[];
};

/** Shift list, close and second-approver forms. */
export function Shifts() {
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<ShiftList>(`/app/shifts?storeId=${encodeURIComponent(storeId)}`);
    setRows(
      body.shifts.map((shift) => [
        shift.shiftId,
        shift.deviceId,
        shift.state,
        String(shift.floatMinor),
        String(shift.expectedMinor),
      ]),
    );
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) => apiGet<ShiftList>(`/app/shifts?storeId=${encodeURIComponent(storeId)}`))
      .then((body) =>
        setRows(
          body.shifts.map((shift) => [
            shift.shiftId,
            shift.deviceId,
            shift.state,
            String(shift.floatMinor),
            String(shift.expectedMinor),
          ]),
        ),
      )
      .catch(() => setError("Select a store before opening shifts."));
  }, []);

  return (
    <section className="grid gap-4">
      <h2 className="text-lg font-semibold">{"Shifts"}</h2>
      {error ? <p role="alert">{error}</p> : null}
      <ResourceForm
        title="Close shift"
        submitLabel="Close shift"
        fields={[
          { name: "shiftId", label: "Shift id" },
          { name: "countedMinor", label: "Counted cash (minor units)", type: "number" },
          { name: "reason", label: "Variance reason", required: false },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/shifts/${encodeURIComponent(values.shiftId ?? "")}/close`,
            {
              shiftId: values.shiftId,
              countedMinor: Number(values.countedMinor),
              reason: values.reason ?? "",
            },
            "PUT",
          );
          await reload();
        }}
      />
      <ResourceForm
        title="Approve variance"
        submitLabel="Approve variance"
        fields={[{ name: "shiftId", label: "Shift id" }]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/shifts/${encodeURIComponent(values.shiftId ?? "")}/approve`,
            {
              shiftId: values.shiftId,
            },
            "PUT",
          );
          await reload();
        }}
      />
      <ResourceTable
        caption="Shifts"
        columns={["Shift", "Device", "State", "Float", "Expected"]}
        rows={rows}
        empty="No shifts are listed for the selected store."
      />
    </section>
  );
}
