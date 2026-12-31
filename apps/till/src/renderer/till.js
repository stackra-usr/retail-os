/**
 * Stackra file contract:
 * Purpose: cashier till renderer for enrollment, shift, cash sale, refund, reprint and lock.
 * Boundary: talks to the local POS API only. No Node APIs. Identity uses the local token stand-in.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
const api = "http://localhost:4000";
const basket = [];

/** Build JSON headers and attach the local development token when one is stored. */
function tokenHeaders() {
  const token = sessionStorage.getItem("retail-os.dev-token");
  const headers = { accept: "application/json", "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  return headers;
}

/** POST or PUT a POS action with a fresh idempotency key. */
async function send(path, body, method = "POST") {
  const verb = method === "PUT" ? "PUT" : "POST";
  const response = await fetch(`${api}${path}`, {
    method: verb,
    headers: { ...tokenHeaders(), "idempotency-key": crypto.randomUUID() },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return response.json();
}

/** Redraw the current basket from scanned catalog rows. */
function renderBasket() {
  const body = document.getElementById("basket");
  body.replaceChildren();
  for (const line of basket) {
    const row = document.createElement("tr");
    for (const value of [line.sku, line.name, String(line.quantity), String(line.priceMinor)]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    body.append(row);
  }
}

function status() {
  return document.getElementById("status");
}

document.getElementById("token-form").addEventListener("submit", (event) => {
  event.preventDefault();
  sessionStorage.setItem("retail-os.dev-token", document.getElementById("dev-token").value);
  status().textContent = "Local token stored for this till window.";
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
    status().textContent = `Till ${enrolled.deviceId} enrolled. Store the secret on this device.`;
  } catch {
    status().textContent = "Till enrollment refused.";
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
    status().textContent = "Staff PIN enrolled.";
  } catch {
    status().textContent = "PIN enrollment refused.";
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
    status().textContent = `Till switched to ${switched.staffUserId}.`;
  } catch {
    status().textContent = "Staff switch refused.";
  }
});

document.getElementById("lock-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const deviceId = document.getElementById("device-id").value;
  try {
    await send(`/app/devices/${encodeURIComponent(deviceId)}/lock`, { deviceId }, "PUT");
    status().textContent = "Till locked.";
  } catch {
    status().textContent = "Till lock refused.";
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
    status().textContent = `Shift ${shift.shiftId} is ${shift.state}.`;
  } catch {
    status().textContent = "Shift refused.";
  }
});

document.getElementById("scan-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const storeId = document.getElementById("store-id").value;
  const barcode = document.getElementById("barcode").value;
  const response = await fetch(
    `${api}/app/products/scan?storeId=${encodeURIComponent(storeId)}&barcode=${encodeURIComponent(barcode)}`,
    { headers: tokenHeaders(), credentials: "include" },
  );
  if (!response.ok) {
    status().textContent = "Scan refused.";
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
  renderBasket();
  status().textContent = `${product.name} added.`;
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
    basket.length = 0;
    renderBasket();
    document.getElementById("reprint-sale-id").value = sale.saleId;
    document.getElementById("refund-sale-id").value = sale.saleId;
    status().textContent = `Receipt ${sale.receiptNumber}. Change ${sale.changeMinor}. Discount ${sale.discountMinor}.`;
  } catch {
    status().textContent = "Sale refused.";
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
    status().textContent = `Drawer expected ${drawer.expectedMinor}.`;
  } catch {
    status().textContent = "Drawer movement refused.";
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
    status().textContent = `Shift ${closed.shiftId} is ${closed.state}.`;
  } catch {
    status().textContent = "Shift close refused.";
  }
});

document.getElementById("reprint-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const printed = await send("/app/receipts/reprint", {
      saleId: document.getElementById("reprint-sale-id").value,
    });
    status().textContent = `Reprinted ${printed.receiptNumber}.`;
  } catch {
    status().textContent = "Reprint refused.";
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
    status().textContent = `Refund ${refunded.returnId} recorded.`;
  } catch {
    status().textContent = "Refund refused.";
  }
});
