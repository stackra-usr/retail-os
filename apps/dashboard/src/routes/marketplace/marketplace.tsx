/**
 * Stackra file contract:
 * Purpose: list published marketplace apps, grant consent, install, bind a credential reference and revoke.
 * Boundary: live API reads and writes. Credential values never enter the dashboard.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";
import { selectedStoreId } from "#src/functions/selected-store.function";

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
  const [listings, setListings] = useState<string[][]>([]);
  const [installations, setInstallations] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const [listingBody, installationBody] = await Promise.all([
      apiGet<ListingList>("/app/listings"),
      apiGet<InstallationList>("/app/installations"),
    ]);
    setListings(
      listingBody.listings.map((listing) => [
        listing.name,
        listing.appKey,
        listing.scopes,
        String(listing.major),
      ]),
    );
    setInstallations(
      installationBody.installations.map((row) => [
        row.installationId,
        row.appKey,
        row.storeId,
        row.state,
        row.scopes,
      ]),
    );
  }

  useEffect(() => {
    void Promise.all([
      apiGet<ListingList>("/app/listings"),
      apiGet<InstallationList>("/app/installations"),
    ])
      .then(([listingBody, installationBody]) => {
        setListings(
          listingBody.listings.map((listing) => [
            listing.name,
            listing.appKey,
            listing.scopes,
            String(listing.major),
          ]),
        );
        setInstallations(
          installationBody.installations.map((row) => [
            row.installationId,
            row.appKey,
            row.storeId,
            row.state,
            row.scopes,
          ]),
        );
      })
      .catch(() => setError("Marketplace data could not be loaded."));
  }, []);

  return (
    <section className="grid gap-6">
      <h2 className="text-lg font-semibold">{"Marketplace"}</h2>
      {error ? <p role="alert">{error}</p> : null}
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
      <ResourceTable
        caption="Published listings"
        columns={["Name", "App", "Scopes", "Major"]}
        rows={listings}
        empty="No published listings are available."
      />
      <ResourceTable
        caption="Installations"
        columns={["Installation", "App", "Store", "State", "Scopes"]}
        rows={installations}
        empty="No apps are installed for this merchant."
      />
    </section>
  );
}
