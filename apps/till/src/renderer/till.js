/**
 * Stackra file contract:
 * Purpose: cashier till renderer: scan a barcode, keep a basket and finalize a cash sale.
 * Boundary: talks to the local POS API only. No Node APIs.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
const api = "http://localhost:4000";
const basket = [];

function tokenHeaders() {
  const token = sessionStorage.getItem("retail-os.dev-token");
  const headers = { accept: "application/json", "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  return headers;
}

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

document.getElementById("scan-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.getElementById("status");
  const storeId = document.getElementById("store-id").value;
  const barcode = document.getElementById("barcode").value;
  const response = await fetch(
    `${api}/app/products/scan?storeId=${encodeURIComponent(storeId)}&barcode=${encodeURIComponent(barcode)}`,
    { headers: tokenHeaders(), credentials: "include" },
  );
  if (!response.ok) {
    status.textContent = "Scan refused.";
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
  status.textContent = `${product.name} added.`;
});

document.getElementById("pay-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.getElementById("status");
  const response = await fetch(`${api}/app/sales/finalize`, {
    method: "POST",
    headers: { ...tokenHeaders(), "idempotency-key": crypto.randomUUID() },
    credentials: "include",
    body: JSON.stringify({
      storeId: document.getElementById("store-id").value,
      shiftId: document.getElementById("shift-id").value,
      deviceId: document.getElementById("device-id").value,
      tenderMinor: Number(document.getElementById("tender").value),
      lines: basket.map((line) => ({ sku: line.sku, quantity: line.quantity })),
      printerOk: true,
    }),
  });
  if (!response.ok) {
    status.textContent = "Sale refused.";
    return;
  }
  const sale = await response.json();
  basket.length = 0;
  renderBasket();
  status.textContent = `Receipt ${sale.receiptNumber}. Change ${sale.changeMinor}.`;
});
