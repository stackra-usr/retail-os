/**
 * Stackra file contract:
 * Purpose: Resolve only active vendor credential references within an authorized installation.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import type { CredentialRef } from "@stackra/integrations/contracts";
/** Documents the ConnectionService declaration in this file. */
export class ConnectionService extends Service {
  /** Documents the ConnectionService reference declaration in this file. */
  reference(
    connection: {
      organization: string;
      installation: string;
      enabled: boolean;
      credential: CredentialRef;
    },
    organization: string,
    installation: string,
  ): CredentialRef | undefined {
    if (
      !organization ||
      !installation ||
      connection.organization !== organization ||
      connection.installation !== installation ||
      connection.enabled !== true
    )
      return undefined;
    return connection.credential;
  }
}
