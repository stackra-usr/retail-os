/**
 * Stackra file contract:
 * Purpose: the overview page of the merchant dashboard.
 * Boundary: local identity stand-in, owner bootstrap, store selection and live API reads.
 * Runtime: browser
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { useEffect, useState } from "react";

import { ResourceForm } from "#src/components/resource-form";
import { apiGet } from "#src/functions/api-get.function";
import { apiSend } from "#src/functions/api-send.function";

type StoreList = { stores: { id: string; name: string; status: string }[] };
type MockIdentity = { mocked: boolean; tokenHint: string };
type Bootstrap = { organizationId: string; storeId: string; staffId: string };

/**
 * Landing page: store the local token, bootstrap the first owner, select a
 * store and seed the demo catalog against the live POS API.
 */
export function Home() {
  const [stores, setStores] = useState<StoreList["stores"]>([]);
  const [mock, setMock] = useState<MockIdentity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function reload() {
    const body = await apiGet<StoreList>("/app/stores");
    setStores(body.stores);
  }

  useEffect(() => {
    void apiGet<MockIdentity>("/api/auth/mock")
      .then(setMock)
      .catch(() => setMock(null));
    void apiGet<StoreList>("/app/stores")
      .then((body) => setStores(body.stores))
      .catch(() =>
        setError("Stores could not be loaded. Store the local development token and retry."),
      );
  }, []);

  return (
    <section className="grid gap-6">
      <h2 className="text-lg font-semibold">{"Overview"}</h2>
      <p>
        {
          "Hosted ZITADEL stays deferred. On this machine, paste the token from `pnpm exec stackra dev token`, then bootstrap the first owner."
        }
      </p>
      {mock?.mocked ? <p>{`Identity stand-in is active. ${mock.tokenHint}.`}</p> : null}
      {error ? <p role="alert">{error}</p> : null}
      {notice ? <p>{notice}</p> : null}
      <p>{`${stores.length} store(s) available to this session.`}</p>
      <ResourceForm
        title="Local development token"
        submitLabel="Store token"
        fields={[{ name: "token", label: "Bearer token" }]}
        onSubmit={(values) => {
          sessionStorage.setItem("retail-os.dev-token", values.token ?? "");
          setNotice("Local token stored for this browser tab.");
        }}
      />
      <ResourceForm
        title="Bootstrap first owner"
        submitLabel="Bootstrap owner"
        fields={[
          { name: "organizationName", label: "Organization name" },
          { name: "storeName", label: "First store name" },
          {
            name: "issuer",
            label: "Issuer",
            defaultValue: "https://zitadel-staging.example.invalid",
          },
          { name: "subject", label: "Subject", defaultValue: "dev-owner" },
          { name: "email", label: "Email", type: "email", defaultValue: "owner@example.invalid" },
        ]}
        onSubmit={async (values) => {
          const created = await apiSend<Bootstrap>("/app/organizations/bootstrap", values);
          await apiSend(
            `/app/stores/${encodeURIComponent(created.storeId)}/select`,
            {
              storeId: created.storeId,
            },
            "PUT",
          );
          await reload();
          setNotice(`Owner bootstrapped. Store ${created.storeId} is selected.`);
        }}
      />
      <ResourceForm
        title="Select store"
        submitLabel="Select store"
        fields={[{ name: "storeId", label: "Store id" }]}
        onSubmit={async (values) => {
          await apiSend(
            `/app/stores/${encodeURIComponent(values.storeId ?? "")}/select`,
            {
              storeId: values.storeId,
            },
            "PUT",
          );
          setNotice(`Store ${values.storeId} is selected.`);
        }}
      />
      <ResourceForm
        title="Seed demo catalog"
        submitLabel="Seed catalog"
        fields={[{ name: "storeId", label: "Store id" }]}
        onSubmit={async (values) => {
          const seeded = await apiSend<{ skus: string[] }>("/app/products/seed", {
            storeId: values.storeId,
          });
          setNotice(`Seeded ${seeded.skus.join(", ")}.`);
        }}
      />
    </section>
  );
}
