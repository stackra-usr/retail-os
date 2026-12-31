/**
 * Stackra file contract:
 * Purpose: cashier till renderer for enrollment, shift, cash sale, refund, reprint and lock.
 * Boundary: talks to the local POS API only. No Node APIs. Identity uses the local token stand-in.
 *          Hardware stays in the Electron main process; this file never opens a printer, scanner or drawer.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
const api = "http://localhost:4000";
const basket = [];
const sessionKeys = {
  token: "retail-os.dev-token",
  storeId: "retail-os.store-id",
  deviceName: "retail-os.device-name",
  deviceId: "retail-os.device-id",
  deviceSecret: "retail-os.device-secret",
  staffUserId: "retail-os.staff-user-id",
  shiftId: "retail-os.shift-id",
  shiftState: "retail-os.shift-state",
  locked: "retail-os.till-locked",
};

/** Last issued or reprinted receipt, used only for the on-screen preview. */
let lastReceipt = null;

/** Build JSON headers and attach the local development token when one is stored. */
function tokenHeaders() {
  const token = sessionStorage.getItem(sessionKeys.token);
  const headers = { accept: "application/json", "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  return headers;
}

/** Read a POS refusal body when the gateway returned JSON; otherwise keep the HTTP status. */
async function refusalMessage(response, fallback) {
  try {
    const body = await response.json();
    if (body && typeof body.code === "string" && body.code.length > 0) {
      const retry = body.retryable === true ? " Retry is allowed." : "";
      return `${fallback} ${body.code}.${retry}`;
    }
  } catch {
    /* The POS may refuse with an empty body; the fallback still names the operation. */
  }
  return `${fallback} HTTP ${response.status}.`;
}

/** Turn a network failure into a cashier-facing message. POS refusals keep their code. */
function networkError(error, fallback) {
  if (error instanceof TypeError) return "POS API is unreachable.";
  return error?.message || fallback;
}

/** POST or PUT a POS action with a fresh idempotency key. */
async function send(path, body, method = "POST") {
  const verb = method === "PUT" ? "PUT" : "POST";
  let response;
  try {
    response = await fetch(`${api}${path}`, {
      method: verb,
      headers: { ...tokenHeaders(), "idempotency-key": crypto.randomUUID() },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new Error(networkError(error, "POS API is unreachable."), { cause: error });
  }
  if (!response.ok) {
    const refused = new Error(await refusalMessage(response, "POS refused the call."));
    refused.status = response.status;
    throw refused;
  }
  return response.json();
}

function field(id) {
  return document.getElementById(id);
}

function status() {
  return document.getElementById("status");
}

function errorBanner() {
  return document.getElementById("error");
}

/** Show a successful till message and clear the previous refusal. */
function setStatus(message) {
  status().textContent = message;
  errorBanner().textContent = "";
}

/** Show a refused operation without dropping the last successful status line. */
function setError(message) {
  errorBanner().textContent = message;
}

function persist(key, value) {
  if (value) sessionStorage.setItem(key, value);
  else sessionStorage.removeItem(key);
}

function restoreField(id, key) {
  const stored = sessionStorage.getItem(key);
  if (stored) field(id).value = stored;
}

/** Keep header chips aligned with the current token, till, staff, shift and lock state. */
function renderHeader() {
  const token = sessionStorage.getItem(sessionKeys.token);
  const deviceId = field("device-id").value || sessionStorage.getItem(sessionKeys.deviceId);
  const deviceName = field("device-name").value || sessionStorage.getItem(sessionKeys.deviceName);
  const staffUserId =
    field("staff-user-id").value || sessionStorage.getItem(sessionKeys.staffUserId);
  const shiftId = field("shift-id").value || sessionStorage.getItem(sessionKeys.shiftId);
  const shiftState = sessionStorage.getItem(sessionKeys.shiftState);
  const locked = sessionStorage.getItem(sessionKeys.locked);

  field("chip-token").textContent = token ? "Stored" : "Not stored";
  field("chip-till").textContent = deviceId ? deviceName || deviceId : "Not enrolled";
  field("chip-staff").textContent = staffUserId || "No staff";
  field("chip-shift").textContent = shiftId ? `${shiftState || "open"} · ${shiftId}` : "Closed";
  field("chip-lock").textContent =
    locked === "true" ? "Locked" : locked === "false" ? "Unlocked" : "Unknown";
}

/** Redraw the current basket from scanned catalog rows. */
function renderBasket() {
  const body = document.getElementById("basket");
  body.replaceChildren();
  let items = 0;
  let total = 0;
  for (const line of basket) {
    items += line.quantity;
    total += line.quantity * line.priceMinor;
    const row = document.createElement("tr");

    const sku = document.createElement("td");
    sku.textContent = line.sku;
    const name = document.createElement("td");
    name.textContent = line.name;
    const qty = document.createElement("td");
    const controls = document.createElement("div");
    controls.className = "qty-controls";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${line.name}`);
    minus.addEventListener("click", () => changeQuantity(line.sku, -1));
    const count = document.createElement("span");
    count.textContent = String(line.quantity);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${line.name}`);
    plus.addEventListener("click", () => changeQuantity(line.sku, 1));
    controls.append(minus, count, plus);
    qty.append(controls);

    const price = document.createElement("td");
    price.textContent = String(line.priceMinor);
    const lineTotal = document.createElement("td");
    lineTotal.textContent = String(line.quantity * line.priceMinor);
    const removeCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeLine(line.sku));
    removeCell.append(remove);

    row.append(sku, name, qty, price, lineTotal, removeCell);
    body.append(row);
  }
  field("basket-count").textContent = String(items);
  field("basket-total").textContent = String(total);
  field("basket-empty").hidden = basket.length > 0;
}

function changeQuantity(sku, delta) {
  const line = basket.find((entry) => entry.sku === sku);
  if (!line) return;
  line.quantity += delta;
  if (line.quantity < 1) basket.splice(basket.indexOf(line), 1);
  renderBasket();
}

function removeLine(sku) {
  const index = basket.findIndex((entry) => entry.sku === sku);
  if (index >= 0) basket.splice(index, 1);
  renderBasket();
}

/** Format the last checkout or reprint as a cashier-facing receipt preview. */
function renderReceipt(targetId, emptyId) {
  const preview = field(targetId);
  const empty = emptyId ? field(emptyId) : null;
  if (!lastReceipt) {
    preview.hidden = true;
    preview.textContent = "";
    if (empty) empty.hidden = false;
    return;
  }
  const lines = [
    "RETAIL OS",
    lastReceipt.kind === "reprint" ? "REPRINT" : "CASH SALE",
    `Receipt ${lastReceipt.receiptNumber}`,
    lastReceipt.saleId ? `Sale ${lastReceipt.saleId}` : "",
    lastReceipt.totalMinor !== undefined ? `Total ${lastReceipt.totalMinor}` : "",
    lastReceipt.discountMinor !== undefined ? `Discount ${lastReceipt.discountMinor}` : "",
    lastReceipt.changeMinor !== undefined ? `Change ${lastReceipt.changeMinor}` : "",
    lastReceipt.loyaltyPoints ? `Loyalty ${lastReceipt.loyaltyPoints}` : "",
    lastReceipt.replayed ? "Replayed commit" : "",
    ...(lastReceipt.lines || []).map(
      (line) => `${line.quantity} × ${line.name} (${line.sku}) @ ${line.priceMinor}`,
    ),
  ].filter(Boolean);
  preview.textContent = lines.join("\n");
  preview.hidden = false;
  if (empty) empty.hidden = true;
}

function showPanel(name) {
  for (const panel of document.querySelectorAll(".panel")) {
    panel.hidden = panel.id !== `panel-${name}`;
  }
  for (const tab of document.querySelectorAll(".till-tabs button")) {
    tab.setAttribute("aria-selected", tab.dataset.panel === name ? "true" : "false");
  }
  if (name === "sale") field("barcode").focus();
}

function restoreSession() {
  restoreField("store-id", sessionKeys.storeId);
  restoreField("device-name", sessionKeys.deviceName);
  restoreField("device-id", sessionKeys.deviceId);
  restoreField("device-secret", sessionKeys.deviceSecret);
  restoreField("staff-user-id", sessionKeys.staffUserId);
  restoreField("shift-id", sessionKeys.shiftId);
  const token = sessionStorage.getItem(sessionKeys.token);
  if (token) field("dev-token").value = token;
  renderHeader();
  renderBasket();
  renderReceipt("sale-receipt");
  renderReceipt("receipt-preview", "receipt-empty");
}

for (const tab of document.querySelectorAll(".till-tabs button")) {
  tab.addEventListener("click", () => showPanel(tab.dataset.panel));
}

document.getElementById("token-form").addEventListener("submit", (event) => {
  event.preventDefault();
  persist(sessionKeys.token, document.getElementById("dev-token").value);
  renderHeader();
  setStatus("Local token stored for this till window.");
});

document.getElementById("enroll-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const enrolled = await send("/app/devices/enroll", {
      storeId: document.getElementById("store-id").value,
      name: document.getElementById("device-name").value,
    });
    document.getElementById("device-id").value = enrolled.deviceId;
    document.getElementById("device-secret").value = enrolled.secret;
    persist(sessionKeys.storeId, document.getElementById("store-id").value);
    persist(sessionKeys.deviceName, document.getElementById("device-name").value);
    persist(sessionKeys.deviceId, enrolled.deviceId);
    persist(sessionKeys.deviceSecret, enrolled.secret);
    persist(sessionKeys.locked, "false");
    renderHeader();
    setStatus(`Till ${enrolled.deviceId} enrolled. Store the secret on this device.`);
  } catch (error) {
    setError(networkError(error, "Till enrollment refused."));
  }
});

document.getElementById("pin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const deviceId = document.getElementById("device-id").value;
  try {
    await send(
      `/app/devices/${encodeURIComponent(deviceId)}/enroll-pin`,
      {
        deviceId,
        secret: document.getElementById("device-secret").value,
        pin: document.getElementById("pin").value,
      },
      "PUT",
    );
    persist(sessionKeys.deviceId, deviceId);
    persist(sessionKeys.deviceSecret, document.getElementById("device-secret").value);
    setStatus("Staff PIN enrolled.");
  } catch (error) {
    setError(networkError(error, "PIN enrollment refused."));
  }
});

document.getElementById("switch-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const deviceId = document.getElementById("device-id").value;
  try {
    const switched = await send(
      `/app/devices/${encodeURIComponent(deviceId)}/switch`,
      {
        deviceId,
        secret: document.getElementById("device-secret").value,
        staffUserId: document.getElementById("staff-user-id").value,
        pin: document.getElementById("switch-pin").value,
      },
      "PUT",
    );
    persist(sessionKeys.staffUserId, switched.staffUserId);
    persist(sessionKeys.locked, switched.locked === true ? "true" : "false");
    persist(sessionKeys.deviceId, switched.deviceId || deviceId);
    renderHeader();
    setStatus(`Till switched to ${switched.staffUserId}.`);
  } catch (error) {
    setError(networkError(error, "Staff switch refused."));
  }
});

document.getElementById("lock-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const deviceId = document.getElementById("device-id").value;
  try {
    const locked = await send(
      `/app/devices/${encodeURIComponent(deviceId)}/lock`,
      { deviceId },
      "PUT",
    );
    persist(sessionKeys.locked, locked.locked === false ? "false" : "true");
    persist(sessionKeys.deviceId, locked.deviceId || deviceId);
    renderHeader();
    setStatus("Till locked.");
  } catch (error) {
    setError(networkError(error, "Till lock refused."));
  }
});

document.getElementById("shift-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const shift = await send("/app/shifts/open", {
      storeId: document.getElementById("store-id").value,
      deviceId: document.getElementById("device-id").value,
      floatMinor: Number(document.getElementById("float").value),
    });
    document.getElementById("shift-id").value = shift.shiftId;
    persist(sessionKeys.shiftId, shift.shiftId);
    persist(sessionKeys.shiftState, shift.state);
    persist(sessionKeys.storeId, document.getElementById("store-id").value);
    persist(sessionKeys.deviceId, document.getElementById("device-id").value);
    renderHeader();
    setStatus(`Shift ${shift.shiftId} is ${shift.state}.`);
  } catch (error) {
    setError(networkError(error, "Shift refused."));
  }
});

document.getElementById("scan-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const storeId = document.getElementById("store-id").value;
  const barcode = document.getElementById("barcode").value;
  try {
    const response = await fetch(
      `${api}/app/products/scan?storeId=${encodeURIComponent(storeId)}&barcode=${encodeURIComponent(barcode)}`,
      { headers: tokenHeaders(), credentials: "include" },
    );
    if (!response.ok) {
      setError(await refusalMessage(response, "Scan refused."));
      return;
    }
    const product = await response.json();
    const existing = basket.find((line) => line.sku === product.sku);
    if (existing) existing.quantity += 1;
    else
      basket.push({
        sku: product.sku,
        name: product.name,
        quantity: 1,
        priceMinor: product.priceMinor,
      });
    persist(sessionKeys.storeId, storeId);
    renderBasket();
    field("barcode").value = "";
    field("barcode").focus();
    setStatus(`${product.name} added. On hand ${product.onHand}.`);
  } catch (error) {
    setError(networkError(error, "Scan refused."));
  }
});

document.getElementById("pay-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const sale = await send("/app/sales/finalize", {
      storeId: document.getElementById("store-id").value,
      shiftId: document.getElementById("shift-id").value,
      deviceId: document.getElementById("device-id").value,
      tenderMinor: Number(document.getElementById("tender").value),
      promotionCode: document.getElementById("promotion-code").value,
      customerId: document.getElementById("customer-id").value,
      lines: basket.map((line) => ({ sku: line.sku, quantity: line.quantity })),
      printerOk: true,
    });
    lastReceipt = {
      kind: "sale",
      saleId: sale.saleId,
      receiptNumber: sale.receiptNumber,
      totalMinor: sale.totalMinor,
      changeMinor: sale.changeMinor,
      discountMinor: sale.discountMinor,
      loyaltyPoints: sale.loyaltyPoints,
      replayed: sale.replayed === true,
      lines: basket.map((line) => ({ ...line })),
    };
    basket.length = 0;
    renderBasket();
    document.getElementById("reprint-sale-id").value = sale.saleId;
    document.getElementById("refund-sale-id").value = sale.saleId;
    persist(sessionKeys.shiftId, document.getElementById("shift-id").value);
    renderReceipt("sale-receipt");
    renderReceipt("receipt-preview", "receipt-empty");
    setStatus(
      `Receipt ${sale.receiptNumber}. Change ${sale.changeMinor}. Discount ${sale.discountMinor}.`,
    );
  } catch (error) {
    setError(networkError(error, "Sale refused."));
  }
});

document.getElementById("cash-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const shiftId = document.getElementById("shift-id").value;
  try {
    const drawer = await send(
      `/app/shifts/${encodeURIComponent(shiftId)}/cash`,
      {
        shiftId,
        kind: document.getElementById("cash-kind").value,
        amountMinor: Number(document.getElementById("cash-amount").value),
      },
      "PUT",
    );
    field("drawer-expected").textContent = `Drawer expected ${drawer.expectedMinor} minor units.`;
    persist(sessionKeys.shiftId, drawer.shiftId || shiftId);
    setStatus(`Drawer expected ${drawer.expectedMinor}.`);
  } catch (error) {
    setError(networkError(error, "Drawer movement refused."));
  }
});

document.getElementById("close-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const shiftId = document.getElementById("shift-id").value;
  try {
    const closed = await send(
      `/app/shifts/${encodeURIComponent(shiftId)}/close`,
      {
        shiftId,
        countedMinor: Number(document.getElementById("counted").value),
        reason: document.getElementById("close-reason").value,
      },
      "PUT",
    );
    persist(sessionKeys.shiftState, closed.state);
    if (closed.state === "open") {
      persist(sessionKeys.shiftId, closed.shiftId);
      field("shift-id").value = closed.shiftId;
    } else {
      persist(sessionKeys.shiftId, "");
      field("shift-id").value = "";
    }
    renderHeader();
    setStatus(`Shift ${closed.shiftId} is ${closed.state}.`);
  } catch (error) {
    setError(networkError(error, "Shift close refused."));
  }
});

document.getElementById("reprint-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const printed = await send("/app/receipts/reprint", {
      saleId: document.getElementById("reprint-sale-id").value,
    });
    lastReceipt = {
      kind: "reprint",
      saleId: document.getElementById("reprint-sale-id").value,
      receiptNumber: printed.receiptNumber,
      lines:
        lastReceipt && lastReceipt.saleId === document.getElementById("reprint-sale-id").value
          ? lastReceipt.lines
          : [],
      totalMinor:
        lastReceipt && lastReceipt.saleId === document.getElementById("reprint-sale-id").value
          ? lastReceipt.totalMinor
          : undefined,
      changeMinor:
        lastReceipt && lastReceipt.saleId === document.getElementById("reprint-sale-id").value
          ? lastReceipt.changeMinor
          : undefined,
      discountMinor:
        lastReceipt && lastReceipt.saleId === document.getElementById("reprint-sale-id").value
          ? lastReceipt.discountMinor
          : undefined,
    };
    renderReceipt("sale-receipt");
    renderReceipt("receipt-preview", "receipt-empty");
    setStatus(`Reprinted ${printed.receiptNumber}.`);
  } catch (error) {
    setError(networkError(error, "Reprint refused."));
  }
});

document.getElementById("refund-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const refunded = await send("/app/sale-returns/refund", {
      saleId: document.getElementById("refund-sale-id").value,
      sku: document.getElementById("refund-sku").value,
      unitsRestocked: Number(document.getElementById("refund-units").value),
      refundMinor: Number(document.getElementById("refund-amount").value),
    });
    setStatus(`Refund ${refunded.returnId} recorded.`);
  } catch (error) {
    setError(networkError(error, "Refund refused."));
  }
});

restoreSession();
showPanel(sessionStorage.getItem(sessionKeys.token) ? "sale" : "setup");
