/**
 * Stackra file contract:
 * Purpose: record and retry webhook deliveries for committed sale events.
 * Boundary: live API reads and writes. Delivery payloads carry ids only.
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

type OutboxList = {
  events: { eventId: string; eventName: string; saleId: string; storeId: string }[];
};
type InstallationList = {
  installations: { installationId: string; storeId: string; state: string; appKey: string }[];
};
type DeliveryResult = { deliveryId: string; eventId: string; state: string };

/** Outbox handoff, delivery record and retry. */
export function Deliveries() {
  const [events, setEvents] = useState<OutboxList["events"]>([]);
  const [installations, setInstallations] = useState<InstallationList["installations"]>([]);
  const [recorded, setRecorded] = useState<DeliveryResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function reload() {
    const storeId = await selectedStoreId();
    const [outbox, installationBody] = await Promise.all([
      apiGet<OutboxList>(`/app/sales/outbox?storeId=${encodeURIComponent(storeId)}`),
      apiGet<InstallationList>("/app/installations"),
    ]);
    setEvents(outbox.events);
    setInstallations(installationBody.installations.filter((row) => row.storeId === storeId));
  }

  useEffect(() => {
    void selectedStoreId()
      .then(async (storeId) => {
        const [outbox, installationBody] = await Promise.all([
          apiGet<OutboxList>(`/app/sales/outbox?storeId=${encodeURIComponent(storeId)}`),
          apiGet<InstallationList>("/app/installations"),
        ]);
        setEvents(outbox.events);
        setInstallations(installationBody.installations.filter((row) => row.storeId === storeId));
      })
      .catch(() => setError("Select a store before opening deliveries."));
  }, []);

  return (
    <PanelPage
      title="Deliveries"
      description="Hand committed sale events to active installations. Retries reuse the same event id."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load deliveries">
          {error}
        </PanelAlert>
      ) : null}
      {notice ? (
        <PanelAlert status="success" title="Delivery update">
          {notice}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Record delivery"
        submitLabel="Record delivery"
        fields={[
          { name: "eventId", label: "Event id" },
          { name: "eventName", label: "Event name", defaultValue: "sale.completed" },
          { name: "installationId", label: "Installation id" },
        ]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          const result = await apiSend<DeliveryResult>("/app/deliveries/record", {
            eventId: values.eventId,
            eventName: values.eventName,
            installationId: values.installationId,
            storeId,
          });
          setRecorded((current) => [result, ...current]);
          setNotice(`Recorded delivery ${result.deliveryId} as ${result.state}.`);
        }}
      />
      <ResourceForm
        title="Retry delivery"
        submitLabel="Retry delivery"
        fields={[
          { name: "eventId", label: "Event id" },
          { name: "status", label: "Last HTTP status", type: "number", defaultValue: "500" },
        ]}
        onSubmit={async (values) => {
          const result = await apiSend<DeliveryResult>("/app/deliveries/retry", {
            eventId: values.eventId,
            status: Number(values.status),
          });
          setRecorded((current) => [result, ...current]);
          setNotice(`Retried ${result.eventId}; state is ${result.state}.`);
        }}
      />
      <ResourceForm
        title="Deliver committed sale events"
        submitLabel="Hand off outbox"
        fields={[]}
        onSubmit={async () => {
          const storeId = await selectedStoreId();
          const active = installations.filter((row) => row.state === "active");
          let delivered = 0;
          for (const event of events) {
            for (const installation of active) {
              const result = await apiSend<DeliveryResult>("/app/deliveries/record", {
                eventId: event.eventId,
                eventName: event.eventName,
                installationId: installation.installationId,
                storeId,
              });
              setRecorded((current) => [result, ...current]);
              delivered += 1;
            }
          }
          await reload();
          setNotice(`Recorded ${delivered} delivery row(s) from the committed outbox.`);
        }}
      />
      <ResourceTable
        caption="Sale outbox"
        columns={["Event", "Name", "Sale", "Store"]}
        rows={events.map((event) => [event.eventId, event.eventName, event.saleId, event.storeId])}
        empty="No committed sale events are waiting for delivery."
      />
      <ResourceTable
        caption="Store installations"
        columns={["Installation", "App", "State"]}
        rows={installations.map((row) => [row.installationId, row.appKey, statusChip(row.state)])}
        empty="No apps are installed for the selected store."
      />
      <ResourceTable
        caption="Deliveries recorded in this session"
        columns={["Delivery", "Event", "State"]}
        rows={recorded.map((row) => [row.deliveryId, row.eventId, statusChip(row.state)])}
        empty="No delivery has been recorded in this browser session. The integrations API does not list deliveries."
      />
    </PanelPage>
  );
}
