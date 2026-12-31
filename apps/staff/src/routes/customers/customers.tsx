/**
 * Stackra file contract:
 * Purpose: the page of the customers route: list and look up customer records.
 * Boundary: presentation and live API reads. Create and consent writes stay on the dashboard.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import { Card, Input, Label, Spinner, TextField } from "heroui-native";
import { useEffect, useMemo, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";

type CustomerList = {
  customers: {
    customerId: string;
    name: string;
    email: string;
    marketing: string;
    contactable: boolean;
  }[];
};

/** The Customers tab's page. */
export function Customers() {
  const [customers, setCustomers] = useState<CustomerList["customers"]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiGet<CustomerList>("/app/customers")
      .then((body) => {
        setCustomers(body.customers);
        setError(null);
      })
      .catch(() => setError("Customers could not be loaded. Store the local token in Settings."))
      .finally(() => setLoading(false));
  }, []);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return customers;
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(needle) ||
        customer.email.toLowerCase().includes(needle) ||
        customer.customerId.toLowerCase().includes(needle),
    );
  }, [customers, query]);

  return (
    <Screen>
      <Card>
        <Card.Body className="gap-3">
          <Card.Title>{"Customers"}</Card.Title>
          <Card.Description>{"Look up a customer by name, email or id."}</Card.Description>
          <TextField>
            <Label>{"Lookup"}</Label>
            <Input
              accessibilityLabel="Customer lookup"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setQuery}
              placeholder="Name, email or id"
              value={query}
            />
          </TextField>
        </Card.Body>
      </Card>
      {loading ? <Spinner /> : null}
      {error ? (
        <Card>
          <Card.Body>
            <Card.Title>{"Customers unavailable"}</Card.Title>
            <Card.Description>{error}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && customers.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No customers"}</Card.Title>
            <Card.Description>{"No customer records are listed."}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {!loading && !error && customers.length > 0 && matches.length === 0 ? (
        <Card>
          <Card.Body>
            <Card.Title>{"No match"}</Card.Title>
            <Card.Description>{"No customer matches that lookup."}</Card.Description>
          </Card.Body>
        </Card>
      ) : null}
      {matches.map((customer) => (
        <Card key={customer.customerId}>
          <Card.Body>
            <Card.Title>{customer.name}</Card.Title>
            <Card.Description>{customer.email}</Card.Description>
            <Card.Description>
              {`${customer.customerId} · marketing ${customer.marketing} · ${
                customer.contactable ? "contactable" : "not contactable"
              }`}
            </Card.Description>
          </Card.Body>
        </Card>
      ))}
    </Screen>
  );
}
