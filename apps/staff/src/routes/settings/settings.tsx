/**
 * Stackra file contract:
 * Purpose: the page of the settings route: app version and the local identity stand-in.
 * Boundary: presentation and local token storage. Hosted ZITADEL stays deferred.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14, rule R7).
 */
import Constants from "expo-constants";
import { Button, Card, Input, Label, TextField } from "heroui-native";
import { useEffect, useState } from "react";

import { Screen } from "#src/components/screen";
import { apiGet } from "#src/functions/api-get.function";
import { sessionToken } from "#src/functions/session-token.function";
import { setSessionToken } from "#src/functions/set-session-token.function";

type MockIdentity = { mocked: boolean; tokenHint: string };

/** The Settings tab's page. */
export function Settings() {
  const [token, setToken] = useState(sessionToken());
  const [mock, setMock] = useState<string>("Checking the local identity stand-in.");
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<MockIdentity>("/api/auth/mock")
      .then((body) =>
        setMock(
          body.mocked ? `Identity stand-in is active. ${body.tokenHint}.` : "Hosted identity.",
        ),
      )
      .catch(() => setMock("The identity stand-in could not be reached."));
  }, []);

  return (
    <Screen>
      <Card>
        <Card.Body>
          <Card.Title>{"Version"}</Card.Title>
          <Card.Description>{Constants.expoConfig?.version ?? "dev"}</Card.Description>
        </Card.Body>
      </Card>
      <Card>
        <Card.Body className="gap-3">
          <Card.Title>{"Local session"}</Card.Title>
          <Card.Description>{mock}</Card.Description>
          <TextField>
            <Label>{"Local development token"}</Label>
            <Input
              accessibilityLabel="Local development token"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setToken}
              placeholder="Paste the stackra dev token"
              value={token}
            />
          </TextField>
          <Button
            variant="secondary"
            onPress={() => {
              setSessionToken(token);
              setSaved(token.trim() ? "Local token stored in memory." : "Local token cleared.");
            }}
          >
            {"Store token"}
          </Button>
          {saved ? <Card.Description>{saved}</Card.Description> : null}
        </Card.Body>
      </Card>
    </Screen>
  );
}
