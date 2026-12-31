/**
 * Stackra file contract:
 * Purpose: list published marketplace apps, grant consent, install, bind a credential reference and revoke.
 * Boundary: live API reads and writes. Credential values never enter the dashboard.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Tabs } from "@heroui/react";
import { useEffect, useState } from "react";

import { PanelAlert } from "#src/components/panel-alert";
import { PanelPage } from "#src/components/panel-page";
import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";
import { statusChip } from "#src/functions/status-chip.function";

type ListingList = { listings: { name: string; appKey: string; scopes: string; major: number }[] };
type InstallationList = {
  installations: {
    installationId: string;
    appKey: string;
    storeId: string;
    state: string;
    scopes: string;
  }[];
};

/** Marketplace consent, install and revoke. */
export function Marketplace() {
  const [listings, setListings] = useState<ListingList["listings"]>([]);
  const [installations, setInstallations] = useState<InstallationList["installations"]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const [listingBody, installationBody] = await Promise.all([
      apiGet<ListingList>("/app/listings"),
      apiGet<InstallationList>("/app/installations"),
    ]);
    setListings(listingBody.listings);
    setInstallations(installationBody.installations);
  }

  useEffect(() => {
    void Promise.all([
      apiGet<ListingList>("/app/listings"),
      apiGet<InstallationList>("/app/installations"),
    ])
      .then(([listingBody, installationBody]) => {
        setListings(listingBody.listings);
        setInstallations(installationBody.installations);
      })
      .catch(() => setError("Marketplace data could not be loaded."));
  }, []);

  return (
    <PanelPage
      title="Marketplace"
      description="Published listings, store consent, installations and credential references."
    >
      {error ? (
        <PanelAlert status="danger" title="Could not load marketplace">
          {error}
        </PanelAlert>
      ) : null}
      <Tabs defaultSelectedKey="listings">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Marketplace sections">
            <Tabs.Tab id="listings">
              {"Listings"}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="installations">
              {"Installations"}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="actions">
              {"Actions"}
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="listings" className="pt-4">
          <ResourceTable
            caption="Published listings"
            columns={["Name", "App", "Scopes", "Major"]}
            rows={listings.map((listing) => [
              listing.name,
              listing.appKey,
              listing.scopes,
              String(listing.major),
            ])}
            empty="No published listings are available."
          />
        </Tabs.Panel>
        <Tabs.Panel id="installations" className="pt-4">
          <ResourceTable
            caption="Installations"
            columns={["Installation", "App", "Store", "State", "Scopes"]}
            rows={installations.map((row) => [
              row.installationId,
              row.appKey,
              row.storeId,
              statusChip(row.state),
              row.scopes,
            ])}
            empty="No apps are installed for this merchant."
          />
        </Tabs.Panel>
        <Tabs.Panel id="actions" className="grid gap-4 pt-4">
          <ResourceForm
            title="Grant store consent"
            submitLabel="Grant consent"
            fields={[
              { name: "appKey", label: "App key" },
              { name: "major", label: "Major version", type: "number" },
              { name: "scopes", label: "Scopes" },
            ]}
            onSubmit={async (values) => {
              const storeId = await selectedStoreId();
              await apiSend("/app/consents/grant", {
                appKey: values.appKey,
                storeId,
                major: Number(values.major),
                scopes: values.scopes,
              });
            }}
          />
          <ResourceForm
            title="Install app"
            submitLabel="Install"
            fields={[
              { name: "appKey", label: "App key" },
              { name: "major", label: "Major version", type: "number" },
              { name: "credentialRef", label: "Credential reference", required: false },
            ]}
            onSubmit={async (values) => {
              const storeId = await selectedStoreId();
              await apiSend("/app/installations/install", {
                appKey: values.appKey,
                storeId,
                major: Number(values.major),
                credentialRef: values.credentialRef ?? "",
              });
              await reload();
            }}
          />
          <ResourceForm
            title="Bind connection reference"
            submitLabel="Bind reference"
            fields={[
              { name: "installationId", label: "Installation id" },
              { name: "credentialRef", label: "Credential reference" },
            ]}
            onSubmit={async (values) => {
              await apiSend("/app/connections/bind", {
                installationId: values.installationId,
                credentialRef: values.credentialRef,
              });
            }}
          />
          <ResourceForm
            title="Revoke installation"
            submitLabel="Revoke"
            fields={[{ name: "installationId", label: "Installation id" }]}
            onSubmit={async (values) => {
              await apiSend(
                `/app/installations/${encodeURIComponent(values.installationId ?? "")}/revoke`,
                { installationId: values.installationId },
                "PUT",
              );
              await reload();
            }}
          />
        </Tabs.Panel>
      </Tabs>
    </PanelPage>
  );
}
