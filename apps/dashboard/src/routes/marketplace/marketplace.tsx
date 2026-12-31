/**
 * Stackra file contract:
 * Purpose: list published marketplace apps and current installations.
 * Boundary: live API reads against the integrations service through the gateway.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { useEffect, useState } from "react";

import { ResourceTable } from "#src/components/resource-table";
import { apiGet } from "#src/functions/api-get.function";

type ListingList = { listings: { name: string; appKey: string; scopes: string; major: number }[] };
type InstallationList = {
  installations: { appKey: string; storeId: string; state: string; scopes: string }[];
};

/** Documents the Marketplace declaration in this file. */
export function Marketplace() {
  const [listings, setListings] = useState<string[][]>([]);
  const [installations, setInstallations] = useState<string[][]>([]);
  const [error, setError] = useState<string | null>(null);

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
      <ResourceTable
        caption="Published listings"
        columns={["Name", "App", "Scopes", "Major"]}
        rows={listings}
        empty="No published listings are available."
      />
      <ResourceTable
        caption="Installations"
        columns={["App", "Store", "State", "Scopes"]}
        rows={installations}
        empty="No apps are installed for this merchant."
      />
    </section>
  );
}
