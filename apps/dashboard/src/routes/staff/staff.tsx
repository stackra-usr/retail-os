/**
 * Stackra file contract:
 * Purpose: invite staff, accept an invitation and revoke a store grant.
 * Boundary: live API writes. The POS API has no staff or invitation list query.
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

type InvitationRow = { invitationId: string; recipient: string; role: string };

/** Staff invitations and grant revocation. */
export function Staff() {
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tokenOpen, setTokenOpen] = useState(false);

  return (
    <PanelPage
      title="Staff"
      description="Invite a staff member, accept an invitation and revoke a store grant. Invitation tokens are shown once."
    >
      {notice ? (
        <PanelAlert status="success" title="Staff update">
          {notice}
        </PanelAlert>
      ) : null}
      <ResourceForm
        title="Invite staff"
        submitLabel="Send invitation"
        fields={[
          { name: "recipient", label: "Recipient email", type: "email" },
          { name: "role", label: "Role", defaultValue: "cashier" },
          { name: "expiresInHours", label: "Expires in hours", type: "number", defaultValue: "24" },
          { name: "storeIds", label: "Store ids (comma separated)", required: false },
        ]}
        onSubmit={async (values) => {
          const selected = await selectedStoreId();
          const storeIds = (values.storeIds ?? "")
            .split(",")
            .map((value) => value.trim())
            .filter((value) => value.length > 0);
          const invited = await apiSend<{ token: string; invitationId: string }>(
            "/app/invitations",
            {
              recipient: values.recipient,
              role: values.role,
              expiresInHours: Number(values.expiresInHours),
              storeIds: storeIds.length > 0 ? storeIds : [selected],
            },
          );
          setInvitations((current) => [
            {
              invitationId: invited.invitationId,
              recipient: values.recipient ?? "",
              role: values.role ?? "",
            },
            ...current,
          ]);
          setToken(invited.token);
          setTokenOpen(true);
          setNotice(`Invitation ${invited.invitationId} created. Copy the token now.`);
        }}
      />
      <ResourceForm
        title="Accept invitation"
        submitLabel="Accept invitation"
        fields={[
          { name: "token", label: "Invitation token", type: "password" },
          { name: "email", label: "Email", type: "email" },
          {
            name: "issuer",
            label: "Issuer",
            defaultValue: "https://zitadel-staging.example.invalid",
          },
          { name: "subject", label: "Subject" },
        ]}
        onSubmit={async (values) => {
          const accepted = await apiSend<{ staffId: string; role: string }>(
            "/app/invitations/accept",
            {
              token: values.token,
              email: values.email,
              issuer: values.issuer,
              subject: values.subject,
            },
          );
          setNotice(`Staff ${accepted.staffId} accepted as ${accepted.role}.`);
        }}
      />
      <ResourceForm
        title="Revoke store grant"
        submitLabel="Revoke grant"
        fields={[{ name: "grantId", label: "Grant id" }]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/grants/${encodeURIComponent(values.grantId ?? "")}/revoke`,
            { grantId: values.grantId },
            "PUT",
          );
          setNotice(`Grant ${values.grantId} is revoked.`);
        }}
      />
      <ResourceTable
        caption="Invitations created in this session"
        columns={["Invitation", "Recipient", "Role"]}
        rows={invitations.map((row) => [row.invitationId, row.recipient, row.role])}
        empty="No invitation has been created in this browser session. The POS API does not list staff."
      />
      <Modal isOpen={tokenOpen} onOpenChange={setTokenOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.Header>
                <Modal.Heading>{"Invitation token"}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>{token ?? "The token is no longer available."}</Modal.Body>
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
