/**
 * Stackra file contract:
 * Purpose: enroll, lock, revoke and switch staff on tills of the selected store.
 * Boundary: live API writes. The POS API has no device list query, so this page keeps the last enrollment in view.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Button, Modal } from "@heroui/react";
import { useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";
import { statusChip } from "#src/functions/status-chip.function";

type EnrolledDevice = { deviceId: string; name: string; state: string };

/** Device enrollment and till access actions. */
export function Devices() {
  const [devices, setDevices] = useState<EnrolledDevice[]>([]);
  const [secret, setSecret] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [secretOpen, setSecretOpen] = useState(false);

  return (
    <PanelPage
      title="Devices"
      description="Enroll a till, set a staff PIN, lock, switch or revoke a device. The device secret is shown once."
    >
      {notice ? (
        <PanelAlert status="success" title="Device update">
          {notice}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Enroll till"
        submitLabel="Enroll device"
        fields={[{ name: "name", label: "Till name" }]}
        onSubmit={async (values) => {
          const storeId = await selectedStoreId();
          const enrolled = await apiSend<{ deviceId: string; secret: string }>(
            "/app/devices/enroll",
            {
              name: values.name,
              storeId,
            },
          );
          setDevices((current) => [
            { deviceId: enrolled.deviceId, name: values.name ?? "", state: "enrolled" },
            ...current,
          ]);
          setSecret(enrolled.secret);
          setSecretOpen(true);
          setNotice(`Device ${enrolled.deviceId} is enrolled. Copy the secret now.`);
        }}
      />
      <ResourceForm
        title="Enroll staff PIN"
        submitLabel="Enroll PIN"
        fields={[
          { name: "deviceId", label: "Device id" },
          { name: "secret", label: "Device secret", type: "password" },
          { name: "pin", label: "Staff PIN", type: "password" },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/devices/${encodeURIComponent(values.deviceId ?? "")}/enroll-pin`,
            {
              deviceId: values.deviceId,
              secret: values.secret,
              pin: values.pin,
            },
            "PUT",
          );
          setNotice(`PIN enrolled on ${values.deviceId}.`);
        }}
      />
      <ResourceForm
        title="Switch staff"
        submitLabel="Switch staff"
        fields={[
          { name: "deviceId", label: "Device id" },
          { name: "secret", label: "Device secret", type: "password" },
          { name: "staffUserId", label: "Staff user id" },
          { name: "pin", label: "Staff PIN", type: "password" },
        ]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/devices/${encodeURIComponent(values.deviceId ?? "")}/switch`,
            {
              deviceId: values.deviceId,
              secret: values.secret,
              staffUserId: values.staffUserId,
              pin: values.pin,
            },
            "PUT",
          );
          setNotice(`Till ${values.deviceId} switched to ${values.staffUserId}.`);
        }}
      />
      <ResourceForm
        title="Lock till"
        submitLabel="Lock device"
        fields={[{ name: "deviceId", label: "Device id" }]}
        onSubmit={async (values) => {
          const locked = await apiSend<{ deviceId: string; state: string; locked: boolean }>(
            `/app/devices/${encodeURIComponent(values.deviceId ?? "")}/lock`,
            { deviceId: values.deviceId },
            "PUT",
          );
          setDevices((current) =>
            current.map((device) =>
              device.deviceId === locked.deviceId ? { ...device, state: locked.state } : device,
            ),
          );
          setNotice(`Device ${locked.deviceId} is locked.`);
        }}
      />
      <ResourceForm
        title="Revoke till"
        submitLabel="Revoke device"
        fields={[{ name: "deviceId", label: "Device id" }]}
        onSubmit={async (values) => {
          const revoked = await apiSend<{ deviceId: string; state: string }>(
            `/app/devices/${encodeURIComponent(values.deviceId ?? "")}/revoke`,
            { deviceId: values.deviceId },
            "PUT",
          );
          setDevices((current) =>
            current.map((device) =>
              device.deviceId === revoked.deviceId ? { ...device, state: revoked.state } : device,
            ),
          );
          setNotice(`Device ${revoked.deviceId} is revoked.`);
        }}
      />
      <ResourceTable
        caption="Devices enrolled in this session"
        columns={["Device", "Name", "State"]}
        rows={devices.map((device) => [device.deviceId, device.name, statusChip(device.state)])}
        empty="No till has been enrolled in this browser session. The POS API does not list devices."
      />
      <Modal isOpen={secretOpen} onOpenChange={setSecretOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.Header>
                <Modal.Heading>{"Device secret"}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>{secret ?? "The secret is no longer available."}</Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  {"Close"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </PanelPage>
  );
}
