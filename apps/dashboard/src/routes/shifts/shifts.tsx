/**
 * Stackra file contract:
 * Purpose: list shifts of the selected store, open, cash, close a shift and approve a variance.
 * Boundary: live API reads and writes.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";
import { statusChip } from "#src/functions/status-chip.function";

type ShiftList = {
  shifts: {
    shiftId: string;
    deviceId: string;
    state: string;
    floatMinor: number;
    expectedMinor: number;
  }[];
};

/** Shift list, open, drawer cash, close and second-approver forms. */
export function Shifts() {
  const [shifts, setShifts] = useState<ShiftList["shifts"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const body = await apiGet<ShiftList>(`/app/shifts?storeId=${encodeURIComponent(storeId)}`);
    setShifts(body.shifts);
  }

  useEffect(() => {
    void selectedStoreId()
      .then((storeId) => apiGet<ShiftList>(`/app/shifts?storeId=${encodeURIComponent(storeId)}`))
      .then((body) => setShifts(body.shifts))
      .catch(() => setError("Select a store before opening shifts."));
  }, []);

  return (
    <PanelPage
      title="Shifts"
      description="Open, cash, close and approve shifts on the selected store."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load shifts">
          {error}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Open shift"
        submitLabel="Open shift"
        fields={[
          { name: "deviceId", label: "Device id" },
          { name: "floatMinor", label: "Float (minor units)", type: "number" },
        ]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          await apiSend("/app/shifts/open", {
            storeId,
            deviceId: values.deviceId,
            floatMinor: Number(values.floatMinor),
          });
          await reload();
        }}
      />
      <ResourceForm
        title="Record drawer cash"
        submitLabel="Record cash"
        fields={[
          { name: "shiftId", label: "Shift id" },
          { name: "kind", label: "Kind (cash_in or cash_out)", defaultValue: "cash_in" },
          { name: "amountMinor", label: "Amount (minor units)", type: "number" },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/shifts/${encodeURIComponent(values.shiftId ?? "")}/cash`,
            {
              shiftId: values.shiftId,
              kind: values.kind,
              amountMinor: Number(values.amountMinor),
            },
            "PUT",
          );
          await reload();
        }}
      />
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
        rows={shifts.map((shift) => [
          shift.shiftId,
          shift.deviceId,
          statusChip(shift.state),
          String(shift.floatMinor),
          String(shift.expectedMinor),
        ])}
        empty="No shifts are listed for the selected store."
      />
    </PanelPage>
  );
}
