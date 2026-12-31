import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openRegister } from "./register.mjs";

const tea = { sku: "TEA", quantity: 1 };
const seed = [
  ["TEA", 375, 2],
  ["BREAD", 250, 5],
];
test("receipt survives restart, duplicate scans merge and retry does not charge twice", () => {
  const path = join(mkdtempSync(join(tmpdir(), "pos-")), "till.db");
  let till = openRegister(path, seed);
  const receipt = till.sell("a", [tea, tea], 1000);
  assert.equal(receipt.total, 750);
  assert.equal(receipt.change, 250);
  assert.equal(receipt.items.length, 1);
  till.close();
  till = openRegister(path);
  assert.deepEqual(till.sell("a", [tea, tea], 1000), receipt);
  assert.throws(() => till.sell("a", [tea], 1000), /sale_id_conflict/);
  assert.equal(till.lookup("TEA").stock, 0);
  till.close();
});
for (const [reason, lines, cash] of [
  ["invalid_tender", [tea], 374],
  ["empty_cart", [], 500],
  ["invalid_line", [{ ...tea, quantity: 1.5 }], 500],
  ["unknown_sku", [tea, { sku: "X", quantity: 1 }], 500],
  ["insufficient_stock", [tea, tea, tea], 2000],
])
  test(reason, () => {
    const till = openRegister(":memory:", seed);
    assert.throws(() => till.sell("a", lines, cash), new RegExp(reason));
    assert.equal(till.lookup("TEA").stock, 2);
    assert.equal(till.sell("a", [{ ...tea, price: 0 }], 375).change, 0);
    till.close();
  });
