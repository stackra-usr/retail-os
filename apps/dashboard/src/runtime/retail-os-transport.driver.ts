/**
 * Stackra file contract:
 * Purpose: `RetailOsTransportDriver`, the `ClientTransport` driver for @retail-os/dashboard.
 * Boundary: HTTP transport only; never imports a service package.
 * Runtime: browser
 * Governing contract: ADR 0260 (decisions 4 and 6); ADR 0307 (rule 1).
 */
import { TransportError } from "@stackra/clients";
import {
  ClientTransport,
  TransportFailure,
  type ClientRequest,
  type ClientSession,
} from "@stackra/clients/contracts";
import { Driver } from "@stackra/container";

import { apiOrigin } from "#src/functions/api-origin.function";
import { readCachedStoreId } from "#src/runtime/read-cached-store-id.function";

const LIST_ARRAY_KEYS = [
  "items",
  "stores",
  "products",
  "levels",
  "sales",
  "receipts",
  "customers",
  "accounts",
  "promotions",
  "suppliers",
  "orders",
  "purchases",
  "transfers",
  "stocktakes",
  "shifts",
  "devices",
  "installations",
  "deliveries",
  "staff",
  "members",
  "roles",
  "permissions",
  "grants",
  "entries",
  "events",
  "payments",
  "refunds",
  "returns",
  "rules",
  "rates",
  "reports",
  "records",
  "organizations",
  "sessions",
  "batches",
  "outbox",
  "reconciliations",
  "ledgers",
  "journals",
  "checkouts",
  "syncs",
] as const;

function normalizeRow(raw: unknown, index: number): Record<string, unknown> {
  if (typeof raw !== "object" || raw === null) return { id: String(index), value: raw };
  const row = raw as Record<string, unknown>;
  const id =
    row["id"] ??
    row["saleId"] ??
    row["receiptId"] ??
    row["shiftId"] ??
    row["staffId"] ??
    row["storeId"] ??
    row["deviceId"] ??
    row["customerId"] ??
    row["supplierId"] ??
    row["transferId"] ??
    row["stocktakeId"] ??
    row["promotionId"] ??
    row["orderId"] ??
    row["returnId"] ??
    row["paymentId"] ??
    row["installationId"] ??
    row["deliveryId"] ??
    row["sku"] ??
    String(index);
  return { ...row, id: String(id) };
}

function toTablePage(payload: unknown, search?: string): Record<string, unknown> {
  let rows: unknown[] = [];
  let totalCount: number | undefined;
  let nextCursor: string | null = null;

  if (Array.isArray(payload)) {
    rows = payload;
  } else if (typeof payload === "object" && payload !== null) {
    const obj = payload as Record<string, unknown>;
    for (const key of LIST_ARRAY_KEYS) {
      if (Array.isArray(obj[key])) {
        rows = obj[key] as unknown[];
        break;
      }
    }
    if (typeof obj["totalCount"] === "number") totalCount = obj["totalCount"];
    if (typeof obj["nextCursor"] === "string") nextCursor = obj["nextCursor"];
  }

  let normalized = rows.map(normalizeRow);
  if (search && search.trim() !== "") {
    const needle = search.trim().toLowerCase();
    normalized = normalized.filter((row) =>
      Object.values(row).some((val) => String(val ?? "").toLowerCase().includes(needle)),
    );
  }

  return {
    items: normalized,
    totalCount: totalCount ?? normalized.length,
    nextCursor,
  };
}

function buildUrl(
  pathTemplate: string,
  input: Record<string, unknown>,
  method: string,
): { url: string; bodyInput: Record<string, unknown> } {
  const used = new Set<string>();
  const resolvedPath = pathTemplate.replaceAll(/:([a-zA-Z0-9_]+)/g, (_match, name: string) => {
    used.add(name);
    return encodeURIComponent(String(input[name] ?? ""));
  });

  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!used.has(key) && value !== undefined && value !== null) {
      rest[key] = value;
    }
  }

  if (method === "GET") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(rest)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        params.set(key, String(value));
      }
    }
    const qs = params.toString();
    return {
      url: `${apiOrigin()}${resolvedPath}${qs ? `?${qs}` : ""}`,
      bodyInput: {},
    };
  }

  return { url: `${apiOrigin()}${resolvedPath}`, bodyInput: rest };
}

/** HTTP `ClientTransport` driver bridging `@stackra/panel` / `@stackra/clients` to the POS API. */
export class RetailOsTransportDriver extends Driver(ClientTransport) {
  private readonly session: ClientSession;

  constructor(session: ClientSession) {
    super();
    this.session = session;
  }

  override async send(request: ClientRequest): Promise<unknown> {
    const endpoint = request.endpoint;
    if (!endpoint) {
      throw TransportError.create({ reason: TransportFailure.Network });
    }

    const method = endpoint.method.toUpperCase();
    const rawInput =
      typeof request.input === "object" && request.input !== null && !Array.isArray(request.input)
        ? ({ ...(request.input as Record<string, unknown>) } as Record<string, unknown>)
        : {};

    const cachedStoreId = readCachedStoreId();
    if (method === "GET" && cachedStoreId && rawInput["storeId"] === undefined) {
      rawInput["storeId"] = cachedStoreId;
    }

    const search = typeof rawInput["search"] === "string" ? rawInput["search"] : undefined;
    const { url, bodyInput } = buildUrl(endpoint.path, rawInput, method);
    const sessionHeaders = await this.session.headers();
    const headers: Record<string, string> = {
      accept: "application/json",
      ...sessionHeaders,
    };

    const init: RequestInit = {
      method,
      headers,
      credentials: "include",
      ...(request.signal ? { signal: request.signal } : {}),
    };

    if (method !== "GET" && method !== "HEAD") {
      headers["content-type"] = "application/json";
      init.body = JSON.stringify(bodyInput);
    }

    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (error) {
      throw TransportError.create({ reason: TransportFailure.Network }, { cause: error });
    }

    if (!response.ok) {
      throw TransportError.create({
        reason: TransportFailure.Response,
        status: response.status,
      });
    }

    const payload: unknown =
      response.status === 204 ? {} : await response.json().catch(() => ({}));

    if (request.kind === "query" && request.key.includes(".list@")) {
      return request.output.parse(toTablePage(payload, search));
    }

    return request.output.parse(payload);
  }

  override async queue(request: ClientRequest): Promise<void> {
    await this.send(request);
  }
}
